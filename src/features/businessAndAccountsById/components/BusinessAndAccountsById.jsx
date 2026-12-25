import { useMemo, useRef, useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router'
import {
  Button,
  Select,
  Typography,
  Form,
  Upload,
  Layout,
  Menu,
  Radio,
  DatePicker,
  InputNumber,
  Row,
  Col,
  Card as AntCard,
} from 'antd'

const { Item: FormItem } = Form
const { Sider, Content } = Layout
import {
  DownloadOutlined,
  UploadOutlined,
} from '@ant-design/icons'
import dayjs from 'dayjs'
import './BusinessAndAccountsById.scss'
import TextArea from 'antd/es/input/TextArea'
import { MultiUserForm } from './MultiUserForm.jsx'
import { Accounts } from '../../accounts/components/Accounts.jsx'
import { Staff } from '../../staff/components/Staff.jsx'

import { JournalEntries } from '../../journals/components/Journals.jsx'
import { useShowMessage } from '../../../hooks/useShowMessage.js'
import {
  useAccountsQuery,
  // useJournalsQuery,
  usePostJournalEntryMutation,
  useLazyBulkUploadTemplateQuery,
  useBulkUploadMutation,
  useGetYearsAndMonthsQuery,
} from '../services/apiSlice.js'
import { useOrgsQuery } from '../../businessAndAccounts/services/apiSlice.js'

const DATE_FORMAT = 'D-MMM-YYYY'


function isAccountsNotFoundResponse(payload) {
  const msg = payload?.msg ?? payload?.message ?? payload?.data?.msg
  return msg === 'Account(s) not found'
}

// const TABLE_COLUMNS = [
//   { title: 'Date', dataIndex: 'date', key: 'date' },
//   { title: 'Debtor', dataIndex: 'debtor', key: 'debtor' },
//   { title: 'Creditor', dataIndex: 'creditor', key: 'creditor' },
//   { title: 'Particulars', dataIndex: 'particulars', key: 'particulars' },
//   { title: 'Amount', dataIndex: 'amount', key: 'amount', align: 'right' },
//   {
//     title: 'Is Adjustment?',
//     dataIndex: 'isAdjustment',
//     key: 'isAdjustment',
//     render: (text) => (text ? 'Yes' : ''),
//   },
// ]

function BusinessAndAccountsById() {
  const [reportYear, setReportYear] = useState({})
  const [months, setMonths] = useState([])
  const [selectedMonth, setSelectedMonth] = useState(null)


  const [isModalSubmitDisabled, setIsModalSubmitDisabled] = useState(false)

  const [multiUserFormOpen, setMultiUserFormOpen] = useState(false)
  const [missingAccountNames, setMissingAccountNames] = useState([])
  const [bulkFileList, setBulkFileList] = useState([])
  const [activeSection, setActiveSection] = useState()
  const { showMessage } = useShowMessage()
  const [form] = Form.useForm()
  const { id, orgName } = useParams()
  const [accountSearch, setAccountSearch] = useState()

  const { data: accounts } = useAccountsQuery(
    // { count: 5 },
    // This option forces a refetch on component mount
    { refetchOnMountOrArgChange: true, OrgId: id, search: accountSearch }
  )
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
        canBookKeep && { key: 'form', label: 'Form' },
        canBookKeep && { key: 'bulkUpload', label: 'Bulk upload' },
        canBookKeep && { key: 'journals', label: 'Journals' },
        canBookKeep && { key: 'reports', label: 'Reports' },
      ].filter(Boolean),
    [canManageStaffAndAccounts, canBookKeep]
  )

  useEffect(() => {
    if (!siderItems.some((item) => item.key === activeSection)) {
      setActiveSection(siderItems[0]?.key)
    }
  }, [activeSection, siderItems])

  const [postJournalEntry] = usePostJournalEntryMutation()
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

  const debitAccount = Form.useWatch('DebtorId', form)
  const creditAccount = Form.useWatch('CreditorId', form)

  const selectedDebtor = accounts?.data?.find((obj) => obj.id == debitAccount)
  const selectedCreditor = accounts?.data?.find(
    (obj) => obj.id == creditAccount
  )


  const navigate = useNavigate()


  const accountSelectOptions = (disabledId) =>
    accounts?.data?.map((obj) => ({
      value: obj.id,
      label: obj?.name ?? '',
      disabled: disabledId != null && obj.id === disabledId,
    })) ?? []

  //   const { data: journals } = useJournalsQuery(
  //     {
  //       OrgId: id,
  //       page: currentPage,
  //       perPage: pageSize,
  //       startDate: rangeStart?.format('YYYY-MM-DD'),
  //       endDate: rangeEnd?.format('YYYY-MM-DD'),
  //       search: searchText.trim() || undefined,
  //     },
  //     { refetchOnMountOrArgChange: true }
  //   )
  
  // const journalPagination = extractJournalPagination(journals)
  // const journalRecords = extractJournalRecords(journals)

  // console.log('journalRecords = ', journalRecords)

  // const journalRows = useMemo(
  //   () =>
  //     journalRecords.map((row, index) => {
  //       const dateValue = row.date ? dayjs(row.date) : null
  //       return {
  //         key: row.id ?? index,
  //         dateValue,
  //         date: dateValue ? dateValue.format(DATE_FORMAT) : '',
  //         debtor: `${row.Debtor.name}`,

  //         creditor: `${row.Creditor.name}`,
  //         particulars: row.particulars ?? '',
  //         amount: row.amount ?? '',
  //       }
  //     }),
  //   [journalRecords]
  // )

  // const journalTotal = Number(journalPagination?.totalRecords) || 0
  // const journalPage = Number(journalPagination?.currentPage) || currentPage
  // const journalPageSize = Number(journalPagination?.totalPerPage) || pageSize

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

  const handlePostJournalEntry = async (values) => {
    try {
      setIsModalSubmitDisabled(true)
      const response = await postJournalEntry({
        ...values,
        date: values.date
          ? dayjs(values.date).format('YYYY-MM-DD HH:mm:ss')
          : undefined,
        orgId: id,
      })

      if (response?.data?.success === true) {
        form.resetFields()
        // lastDebtorRef.current = undefined
        // lastCreditorRef.current = undefined
        showMessage({
          type: 'success',
          content: response?.data?.msg ?? 'Journal entry posted successfully!',
        })
      } else {
        showMessage({
          type: 'error',
          content: response?.error?.data?.msg ?? 'Failed to post journal entry',
        })
      }
    } catch (info) {
      console.log('Error posting journal entry:', info)
    } finally {
      setIsModalSubmitDisabled(false)
    }
  }


  const onSearch = async (value, type) => {
    console.log('search:', value, type)
    try {
      if (type === 'debtor' || type === 'creditor') {
        setAccountSearch(value)
      }
    } catch (error) {
      console.log('Error searching:', error)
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
        <Sider
          width={200}
          theme="light"
          className="accounts-by-id__sider"
        >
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
          {activeSection === 'form' && (
            <section className="accounts-by-id__panel accounts-by-id__journal">
              <Form
                form={form}
                layout="vertical"
                onFinish={handlePostJournalEntry}
                initialValues={{ date: dayjs() }}
              >
                <AntCard
                  title="Journal Entry"
                  className="accounts-by-id__panel-title"
                >
                  <Row gutter={24}>
                    <Col xs={24} xl={12} span={24} md={24} sm={24}>
                      <FormItem
                        name="date"
                        label="Date:"
                        rules={[{ required: true, message: 'Select Date' }]}
                      >
                        <DatePicker
                          placeholder="Select Date"
                          format={DATE_FORMAT}
                          allowClear={false}
                          style={{ width: '100%', marginBottom: 0 }}
                        />
                      </FormItem>
                    </Col>
                    <Col xs={24} xl={12} span={24} md={24} sm={24}>
                      <FormItem
                        label="Amount:"
                        name="amount"
                        rules={[{ required: true, message: 'Enter Amount' }]}
                      >
                        <InputNumber
                          min={0.1}
                          style={{ width: '100%', marginBottom: 0 }}
                          placeholder="Amount"
                        />
                      </FormItem>
                    </Col>
                  </Row>
                  <Row gutter={24}>
                    <Col xs={24} xl={12} span={24} md={24} sm={24}>
                      <FormItem
                        label="Debtor:"
                        name="DebtorId"
                        rules={[{ required: true, message: 'Select Debtor' }]}
                        style={{ flex: 1, marginBottom: 0 }}
                        extra={
                          <>
                            <div className="accounts-by-id__account-meta">
                              <div>
                                A/c Category:{' '}
                                {debitAccount
                                  ? (selectedDebtor?.AccCategsM?.name ?? '-')
                                  : '-'}
                              </div>
                              <div>
                                Debit Credit Rule:{' '}
                                {debitAccount
                                  ? (selectedDebtor?.AccCategsM
                                      ?.debitCreditRule ?? '-')
                                  : '-'}
                              </div>
                            </div>
                            <br />
                          </>
                        }
                      >
                        <Select
                          options={accountSelectOptions(creditAccount)}
                          placeholder="Select Debtor"
                          showSearch={{
                            onSearch: (value) => onSearch(value, 'debtor'),
                            filterOption: false,
                          }}
                        />
                      </FormItem>
                    </Col>
                    <Col xs={24} xl={12} span={24} md={24} sm={24}>
                      <FormItem
                        label="Creditor:"
                        name="CreditorId"
                        rules={[{ required: true, message: 'Select Creditor' }]}
                        style={{ flex: 1, marginBottom: 0 }}
                        extra={
                          <>
                            <div className="accounts-by-id__account-meta">
                              <div>
                                A/c Category:{' '}
                                {creditAccount
                                  ? (selectedCreditor?.AccCategsM?.name ?? '-')
                                  : '-'}
                              </div>
                              <div>
                                Debit Credit Rule:{' '}
                                {creditAccount
                                  ? (selectedCreditor?.AccCategsM
                                      ?.debitCreditRule ?? '-')
                                  : '-'}
                              </div>
                            </div>
                            <br />
                          </>
                        }
                      >
                        <Select
                          options={accountSelectOptions(debitAccount)}
                          placeholder="Select Creditor"
                          showSearch={{
                            onSearch: (value) => onSearch(value, 'creditor'),
                            filterOption: false,
                          }}
                        />
                      </FormItem>
                    </Col>
                    <Col xs={24} xl={12} span={24} md={24} sm={24}>
                      <FormItem
                        label="Is Adjustment?"
                        name="isAdjustment"
                        rules={[
                          {
                            required: true,
                            message: 'Select Yes / No',
                          },
                        ]}
                      >
                        <Radio.Group>
                          <Radio value={true}>Yes</Radio>
                          <Radio value={false}>No</Radio>
                        </Radio.Group>
                      </FormItem>
                    </Col>
                  </Row>
                  <Row gutter={24}>
                    <Col xs={24} xl={24} span={24} md={24} sm={24}>
                      <FormItem
                        label="Particulars:"
                        name="particulars"
                        rules={[
                          { required: true, message: 'Enter Particulars' },
                        ]}
                      >
                        <TextArea placeholder="Particulars" />
                      </FormItem>
                    </Col>
                  </Row>
                  <Row gutter={24}>
                    <Col xs={24} xl={24} span={24} md={24} sm={24}>
                      <Form.Item className="text-center">
                        <Button
                          type="primary"
                          size="medium"
                          htmlType="submit"
                          disabled={isModalSubmitDisabled}
                        >
                          Post Journal Entry
                        </Button>
                      </Form.Item>
                    </Col>
                  </Row>
                </AntCard>
              </Form>
            </section>
          )}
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
          
          {activeSection === 'journals' && <JournalEntries />}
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
