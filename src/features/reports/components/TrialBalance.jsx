import { Typography, Table } from 'antd'

export function TrialBalance({ trialBalance }) {
  const columns = [
    {
      title: 'Particulars',
      dataIndex: 'accountName',
      key: 'accountName',
      render: (_, record) => {
        return (
          <div style={{ textAlign: 'left' }}>{`${record.accountName} A/c`}</div>
        )
      },
    },
    {
      title: 'Unadjusted Dr.',
      dataIndex: 'unadjustedDebit',
      key: 'unadjustedDebit',
    },
    {
      title: 'Unadjusted Cr.',
      dataIndex: 'unadjustedCredit',
      key: 'unadjustedCredit',
    },
    {
      title: 'Adjustment Dr.',
      dataIndex: 'adjustmentsDebit',
      key: 'adjustmentsDebit',
    },
    {
      title: 'Adjustment Cr.',
      dataIndex: 'adjustmentsCredit',
      key: 'adjustmentsCredit',
    },
    {
      title: 'Adjusted Dr.',
      dataIndex: 'adjustedDebit',
      key: 'adjustedDebit',
    },
    {
      title: 'Adjusted Cr.',
      dataIndex: 'adjustedCredit',
      key: 'adjustedCredit',
    },
  ]
  return (
    <div className="reports-ledger">
      <h3>{trialBalance?.heading}</h3>
      <Table
        bordered
        rowKey={(row, index) => row.id ?? `${row.date}-${index}`}
        columns={columns}
        dataSource={
          Array.isArray(trialBalance?.entries) ? trialBalance.entries : []
        }
      />
    </div>
  )
}

export default TrialBalance
