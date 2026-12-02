import { Table } from 'antd'

function formatAmount(value) {
  if (value === '' || value == null) return ''
  return value
}

export function ProfitAndLoss({ profitAndLoss }) {
  const entries = Array.isArray(profitAndLoss?.entries)
    ? profitAndLoss.entries
    : []

  const columns = [
    {
      title: (
        <span className="reports-ledger__side reports-ledger__side--dr">
          Dr.
        </span>
      ),
      children: [
        {
          title: 'Particulars',
          dataIndex: 'debitParticulars',
          key: 'debitParticulars',
        },
        {
          title: 'Amount',
          dataIndex: 'debitAmount',
          key: 'debitAmount',
          align: 'right',
          render: formatAmount,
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
          title: 'Particulars',
          dataIndex: 'creditParticulars',
          key: 'creditParticulars',
        },
        {
          title: 'Amount',
          dataIndex: 'creditAmount',
          key: 'creditAmount',
          align: 'right',
          render: formatAmount,
        },
      ],
    },
  ]

  return (
    <div className="reports-ledger">
      <h3>{profitAndLoss?.heading}</h3>
      <Table
        bordered
        pagination={false}
        rowKey={(row, index) =>
          `${row.debitParticulars ?? ''}-${row.creditParticulars ?? ''}-${index}`
        }
        rowClassName={(row) =>
          row.debitParticulars === 'Total' || row.creditParticulars === 'Total'
            ? 'reports-ledger__total-row'
            : ''
        }
        columns={columns}
        dataSource={entries}
      />
    </div>
  )
}

export default ProfitAndLoss
