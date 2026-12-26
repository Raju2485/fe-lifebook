import { useState } from 'react'
import { useParams } from 'react-router'


import {
  Form,
  InputNumber,
  Row,
  Col,
  Card as AntCard,
  Select,
  Radio,
  DatePicker,
  Button,
} from 'antd'
const { Item: FormItem } = Form

import TextArea from 'antd/es/input/TextArea'

import dayjs from 'dayjs'

import {
  useAccountsQuery,
  usePostJournalEntryMutation,
} from '../services/apiSlice.js'
import { useShowMessage } from '../../../hooks/useShowMessage.js'


import { JournalEntries } from '../../journals/index.js'

const DATE_FORMAT = 'D-MMM-YYYY'

export function JournalForm() {  
  const [form] = Form.useForm()  
    const { showMessage } = useShowMessage()

  const { id, orgName } = useParams()
  const [isModalSubmitDisabled, setIsModalSubmitDisabled] = useState(false)
  const [accountSearch, setAccountSearch] = useState('')

  const [postJournalEntry] = usePostJournalEntryMutation()
  const debitAccount = Form.useWatch('DebtorId', form)
  const creditAccount = Form.useWatch('CreditorId', form)

  const { data: accounts } = useAccountsQuery(
    // This option forces a refetch on component mount
    { refetchOnMountOrArgChange: true, OrgId: id, search: accountSearch }
  )

  const selectedDebtor = accounts?.data?.find((obj) => obj.id == debitAccount)
  const selectedCreditor = accounts?.data?.find(
    (obj) => obj.id == creditAccount
  )


  const accountSelectOptions = (disabledId) =>
    accounts?.data?.map((obj) => ({
      value: obj.id,
      label: obj?.name ?? '',
      disabled: disabledId != null && obj.id === disabledId,
    })) ?? []
  
  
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


  return (
    <div className="accounts-by-id__panel accounts-by-id__journal">
      <Form
        form={form}
        layout="vertical"
        onFinish={handlePostJournalEntry}
        initialValues={{ date: dayjs() }}
      >
        <AntCard title="Journal Entry" className="accounts-by-id__panel-title">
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
                          ? (selectedDebtor?.AccCategsM?.debitCreditRule ?? '-')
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
                          ? (selectedCreditor?.AccCategsM?.debitCreditRule ??
                            '-')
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
                rules={[{ required: true, message: 'Enter Particulars' }]}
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
      <JournalEntries />
    </div>
  )
}

export default JournalForm
