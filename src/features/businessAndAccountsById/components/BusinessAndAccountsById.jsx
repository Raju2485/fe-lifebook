import { useMemo,  useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router'
import {
  Button,
  Select,
  Typography,
  Upload,
  Layout,
  Menu,
} from 'antd'


const { Sider, Content } = Layout
import {
  DownloadOutlined,
  UploadOutlined,
} from '@ant-design/icons'
import './BusinessAndAccountsById.scss'
import { MultiUserForm } from './MultiUserForm.jsx'
import { Accounts } from '../../accounts/components/Accounts.jsx'
import { Staff } from '../../staff/components/Staff.jsx'
import { JournalEntries } from '../../journals/index.js'
import { JournalForm } from '../../journalForm/index.js'
import { useShowMessage } from '../../../hooks/useShowMessage.js'
import {
  useLazyBulkUploadTemplateQuery,
  useBulkUploadMutation,
  useGetYearsAndMonthsQuery,
} from '../services/apiSlice.js'
import { useOrgsQuery } from '../../businessAndAccounts/services/apiSlice.js'




function isAccountsNotFoundResponse(payload) {
  const msg = payload?.msg ?? payload?.message ?? payload?.data?.msg
  return msg === 'Account(s) not found'
}

function BusinessAndAccountsById() {
  const [reportYear, setReportYear] = useState({})
  const [months, setMonths] = useState([])
  const [selectedMonth, setSelectedMonth] = useState(null)



  const [multiUserFormOpen, setMultiUserFormOpen] = useState(false)
  const [missingAccountNames, setMissingAccountNames] = useState([])
  const [bulkFileList, setBulkFileList] = useState([])
  const [activeSection, setActiveSection] = useState()
  const { showMessage } = useShowMessage()
  const { id, orgName } = useParams()

  const { data: orgs } = useOrgsQuery({
    refetchOnMountOrArgChange: true,
    id: id,
  })
  const currentOrg = orgs?.data

  const currentOrgRoles =
    currentOrg?.StaffJs?.[0]?.RolesMs?.map((role) =>
      role?.name?.toLowerCase()
    ) ?? []
  console.log('currentOrgRoles = ', currentOrgRoles)
  const isAdmin = currentOrg?.StaffJs?.[0]?.isAdmin ? true : false

  if (isAdmin) {
    currentOrgRoles.push('admin')
  }

  const canManageStaffAndAccounts = ['admin', 'book keeper'].some((role) =>
    currentOrgRoles.includes(role)
  )
  const canBookKeep = currentOrgRoles.includes('book keeper')

  const siderItems = useMemo(
    () =>
      [
        canManageStaffAndAccounts && { key: 'staff', label: 'Staff' },
        canManageStaffAndAccounts && { key: 'accounts', label: 'Accounts' },
        canBookKeep && { key: 'form', label: 'Journal Form' },
        canBookKeep && { key: 'journals', label: 'Journals' },
        canBookKeep && { key: 'bulkUpload', label: 'Bulk upload' },
        canBookKeep && { key: 'reports', label: 'Reports' },
      ].filter(Boolean),
    [canManageStaffAndAccounts, canBookKeep]
  )

  useEffect(() => {
    if (!siderItems.some((item) => item.key === activeSection)) {
      setActiveSection(siderItems[0]?.key)
    }
  }, [activeSection, siderItems])


  const [bulkUpload, { isLoading: isBulkUploading }] = useBulkUploadMutation()
  

  const [downloadBulkUploadTemplate] = useLazyBulkUploadTemplateQuery()

  const { data: yearsAndMonths } = useGetYearsAndMonthsQuery({
    OrgId: id,
    type: 'financial-reports',
  })
  useEffect(() => {
    const years = yearsAndMonths?.data ?? []
    if (years.length === 0) {
      setReportYear(null)
      return
    }
    const stillSelected = years.find((item) => item.id === reportYear?.id)
    setReportYear(stillSelected ?? years[0])
  }, [reportYear?.id, yearsAndMonths])

  useEffect(() => {
    setMonths(
      yearsAndMonths?.data?.find((item) => item.id === reportYear?.id)
        ?.months ?? []
    )
  }, [reportYear, yearsAndMonths])



  const navigate = useNavigate()

  const handleTemplateDownload = async () => {
    try {
      const bulkUploadTemplate = await downloadBulkUploadTemplate({
        OrgId: id,
      }).unwrap()
      if (!bulkUploadTemplate) {
        throw new Error('Template not available')
      }

      const blob =
        bulkUploadTemplate instanceof Blob
          ? bulkUploadTemplate
          : new Blob([bulkUploadTemplate], {
              type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'bulk-upload-template.xlsx'
      a.click()
      window.URL.revokeObjectURL(url)
      showMessage({
        type: 'success',
        content: 'Template downloaded successfully!',
      })
    } catch (error) {
      showMessage({
        type: 'error',
        content: error?.data?.msg ?? 'Failed to download template',
      })
    }
  }

  const uploadBulkUploadTemplateProps = {
    accept: '.xlsx,.xls',
    maxCount: 1,
    fileList: bulkFileList,
    disabled: isBulkUploading,
    beforeUpload: (file) => {
      setBulkFileList([file])
      return false
    },
    onRemove: () => {
      if (isBulkUploading) return false
      setBulkFileList([])
    },
  }

  const handleBulkUploadSubmit = async () => {
    const selected = bulkFileList[0]
    const file = selected?.originFileObj ?? selected
    if (!file) return

    try {
      const response = await bulkUpload({ file, OrgId: id }).unwrap()
      if (isAccountsNotFoundResponse(response)) {
        const names = response?.data ?? []
        setMissingAccountNames(names)
        setMultiUserFormOpen(true)
        showMessage({
          type: 'warning',
          content:
            names.length > 0
              ? `${names.length} account(s) not found. Create them, then retry bulk upload.`
              : 'Account(s) not found',
        })
        return
      }
      if (response?.data?.success === true || response?.success === true) {
        setBulkFileList([])
        showMessage({
          type: 'success',
          content:
            response?.data?.msg ??
            'Bulk journals entries uploaded successfully!',
        })
      } else {
        const message = response?.error?.data?.msg ? (
          Array.isArray(response?.error?.data?.msg) ? (
            <ol>
              {response?.error?.data?.msg.map((err) => (
                <li key={err}>{err}</li>
              ))}
            </ol>
          ) : (
            response?.error?.data?.msg
          )
        ) : (
          'Failed to upload bulk journals entries.'
        )
        showMessage({
          type: 'error',
          content: message,
        })
      }
    } catch (error) {
      const payload = error?.data ?? error
      if (isAccountsNotFoundResponse(payload)) {
        const names = payload?.data ?? []
        setMissingAccountNames(names)
        setMultiUserFormOpen(true)
        showMessage({
          type: 'warning',
          content:
            names.length > 0
              ? `${names.length} account(s) not found. Create them, then retry bulk upload.`
              : 'Account(s) not found',
        })
        return
      }
      const message = error?.data?.msg ? (
        Array.isArray(error?.data?.msg) ? (
          <ol>
            {error.data.msg.map((err) => (
              <li key={err}>{err}</li>
            ))}
          </ol>
        ) : (
          error.data.msg
        )
      ) : (
        'Failed to upload bulk journals entries'
      )
      showMessage({
        type: 'error',
        content: message,
      })
    }
  }

  return (
    <div className="accounts-by-id">
      <Typography.Title level={3} className="accounts-by-id__org-name-card">
        <span className="accounts-by-id__org-name">
          {orgName}
          {isAdmin && <span className="accounts-by-id__role">Admin</span>}
        </span>
      </Typography.Title>

      <Layout className="accounts-by-id__layout">
        <Sider width={200} theme="light" className="accounts-by-id__sider">
          <Menu
            mode="inline"
            selectedKeys={activeSection ? [activeSection] : []}
            items={siderItems}
            onClick={({ key }) => setActiveSection(key)}
          />
        </Sider>
        <Content className="accounts-by-id__content">
          {activeSection === 'staff' && <Staff />}
          {activeSection === 'accounts' && <Accounts />}
          {activeSection === 'form' && <JournalForm />}
          {activeSection === 'journals' && <JournalEntries />}
          {activeSection === 'bulkUpload' && (
            <section className="accounts-by-id__panel accounts-by-id__reports">
              <div className="flex">
                <Button
                  type="default"
                  className="flex-button"
                  icon={<DownloadOutlined />}
                  iconPlacement="end"
                  onClick={handleTemplateDownload}
                >
                  Bulk upload template
                </Button>
                <div className="accounts-by-id__bulk-upload-row">
                  <Upload
                    {...uploadBulkUploadTemplateProps}
                    className="accounts-by-id__upload"
                  >
                    <Button
                      type="default"
                      className="flex-button"
                      icon={<UploadOutlined />}
                      iconPlacement="end"
                      disabled={isBulkUploading}
                    >
                      Bulk upload
                    </Button>
                  </Upload>
                  <Button
                    type="primary"
                    className="flex-button accounts-by-id__bulk-submit"
                    onClick={handleBulkUploadSubmit}
                    loading={isBulkUploading}
                    disabled={bulkFileList.length === 0 || isBulkUploading}
                  >
                    Submit
                  </Button>
                </div>
              </div>
            </section>
          )}

          {activeSection === 'reports' && (
            <section className="accounts-by-id__panel accounts-by-id__reports">
              <div className="accounts-by-id__reports-header">
                <Typography.Title
                  level={5}
                  className="accounts-by-id__panel-title"
                >
                  Financial Reports:
                </Typography.Title>
                <Select
                  value={reportYear?.id}
                  options={yearsAndMonths?.data?.map((item) => ({
                    value: item.id,
                    label: item.year,
                  }))}
                  onChange={(yearId) => {
                    const selected = yearsAndMonths?.data?.find(
                      (item) => item.id === yearId
                    )
                    setReportYear(selected ?? null)
                    setSelectedMonth(null)
                  }}
                  style={{ width: 88 }}
                />
              </div>

              <div className="accounts-by-id__month-grid">
                {months?.length > 0 ? (
                  months.map((month) => (
                    <Button
                      key={month.id}
                      type={
                        selectedMonth === month.monthName
                          ? 'primary'
                          : 'default'
                      }
                      className="accounts-by-id__month-btn"
                      onClick={() => {
                        setSelectedMonth(month.monthName)
                        navigate(
                          `/reports?OrgId=${id}&YearsM_Id=${reportYear.id}&MonthsM_Id=${month.id}`
                        )
                      }}
                    >
                      {month.monthName}
                    </Button>
                  ))
                ) : (
                  <Typography.Text>No months found</Typography.Text>
                )}
              </div>
            </section>
          )}
        </Content>
      </Layout>

      {multiUserFormOpen && (
        <MultiUserForm
          multiUserFormOpen={multiUserFormOpen}
          setMultiUserFormOpen={(open) => {
            setMultiUserFormOpen(open)
            if (!open) setMissingAccountNames([])
          }}
          missingAccountNames={missingAccountNames}
        />
      )}
    </div>
  )
}

export { BusinessAndAccountsById }
