import { Table } from 'antd'

export function Ledger({ ledger }) {
  console.log('ledger = ', ledger)
  const columns = [
    {
      title: (
        <span className="reports-ledger__side reports-ledger__side--dr">
          Dr.
        </span>
      ),
      children: [
        {
          title: 'Date',
          dataIndex: 'debitDate',
          key: 'debitDate',
        },
        {
          title: 'Particulars',
          dataIndex: 'debitParticulars',
          key: 'debitParticulars',
        },
        {
          title: 'Amount Dr.',
          dataIndex: 'debitAmount',
          key: 'debitAmount',
        },
        {
          title: 'Is Adjustment?',
          dataIndex: 'debitIsAdjustment',
          key: 'debitIsAdjustment',
          render: (text) => (text ? 'Yes' : ''),
        },
      ],
    },
    {
      title: (
        <span className="reports-ledger__side reports-ledger__side--cr">
          Cr.
        </span>
      ),
      children: [
        {
          title: 'Date',
          dataIndex: 'creditDate',
          key: 'creditDate',
        },
        {
          title: 'Particulars',
          dataIndex: 'creditParticulars',
          key: 'creditParticulars',
        },
        {
          title: 'Amount Cr.',
          dataIndex: 'creditAmount',
          key: 'creditAmount',
        },
        {
          title: 'Is Adjustment?',
          dataIndex: 'creditIsAdjustment',
          key: 'creditIsAdjustment',
          render: (text) => (text ? 'Yes' : ''),
        },
      ],
    },
  ]
  return (
    <div className="reports-ledger">
      <h3>{ledger?.jsonData?.heading}</h3>
      <Table
        bordered
        rowKey={(row, index) => row.id ?? `${row.date}-${index}`}
        columns={columns}
        dataSource={
          Array.isArray(ledger?.jsonData?.entries)
            ? ledger?.jsonData?.entries
            : []
        }
      />
    </div>
  )
}

export default Ledger
