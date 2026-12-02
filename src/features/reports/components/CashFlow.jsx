import { Table } from 'antd'

function formatAmount(value) {
  if (value === '' || value == null) return ''
  return value
}

function isSectionRow(row) {
  return row.amount === '' || row.amount == null
}

function isSummaryRow(row) {
  const particulars = row.particulars ?? ''
  return (
    particulars.startsWith('Net ') ||
    particulars.startsWith('Opening ') ||
    particulars.startsWith('Closing ')
  )
}

export function CashFlow({ cashFlow }) {
  const entries = Array.isArray(cashFlow?.entries) ? cashFlow.entries : []

  const columns = [
    {
      title: 'Particulars',
      dataIndex: 'particulars',
      key: 'particulars',
      render: (value, row) => (
        <span
          className={
            !isSectionRow(row) && !isSummaryRow(row)
              ? 'reports-ledger__indent'
              : undefined
          }
        >
          {value}
        </span>
      ),
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      align: 'right',
      width: 160,
      render: formatAmount,
    },
  ]

  return (
    <div className="reports-ledger">
      <h3>{cashFlow?.heading}</h3>
      <Table
        bordered
        pagination={false}
        rowKey={(row, index) => `${row.particulars ?? ''}-${index}`}
        rowClassName={(row) =>
          isSectionRow(row) || isSummaryRow(row)
            ? 'reports-ledger__total-row'
            : ''
        }
        columns={columns}
        dataSource={entries}
      />
    </div>
  )
}

export default CashFlow
