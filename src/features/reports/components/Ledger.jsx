import { Typography, Table, Flex, Divider } from 'antd'

export function Ledger({ ledger }) {
  const columns = [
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
      title: 'Date',
      dataIndex: 'creditDate',
      key: 'creditDate',
    },
    {
      title: 'Particulars',
      dataIndex: 'creditParticulars',
      key: 'creditParticulars',
      // render: (_, record) => {
      //   return (
      //     <div
      //       style={{ textAlign: 'left' }}
      //     >{`'To' ${record.creditParticulars}`}</div>
      //   )
      // },
    },
    {
      title: 'Amount Cr.',
      dataIndex: 'creditAmount',
      key: 'creditAmount',
    },
  ]
  return (
    <div className="reports-ledger">
      <h3>{ledger?.heading}</h3>
      <Flex gap="small" align="stretch" justify="stretch" horizontal>
        <div>Dr.</div>
        <Divider vertical />
        <div>Cr.</div>
      </Flex>
      <Table
        bordered
        rowKey={(row, index) => row.id ?? `${row.date}-${index}`}
        columns={columns}
        dataSource={
          Array.isArray(ledger?.flattenEntries) ? ledger.flattenEntries : []
        }
      />
    </div>
  )
   
}

export default Ledger