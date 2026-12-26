import {
  DatePicker,
  Flex,
  Input,
  Pagination,
  Select,
  Table,
} from 'antd'

import {
  SearchOutlined,
} from '@ant-design/icons'

import { useMemo, useRef, useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router'
import dayjs from 'dayjs'
import {
  useJournalsQuery,
} from '../services/apiSlice.js'
import { useDebounce } from '../../../hooks/useDebounce.js'


export function JournalEntries() {
      const [rangeStart, setRangeStart] = useState(dayjs().startOf('year'))
      const [rangeEnd, setRangeEnd] = useState(dayjs())
      const [searchText, setSearchText] = useState('')
    //   const [debouncedSearch, setDebouncedSearch] = useState('')
      const [currentPage, setCurrentPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)
    
    const { id, orgName } = useParams()
    
    const DATE_FORMAT = 'D-MMM-YYYY'

    const debouncedSearch = useDebounce(searchText, 400)
    
    const { data: journals } = useJournalsQuery(
      {
        OrgId: id,
        page: currentPage,
        perPage: pageSize,
        startDate: rangeStart?.format('YYYY-MM-DD'),
        endDate: rangeEnd?.format('YYYY-MM-DD'),
        search: debouncedSearch || undefined,
      },
      { refetchOnMountOrArgChange: true }
    )
    
function extractJournalPagination(journals) {
  return journals?.pagination ?? journals?.data?.pagination ?? null
}

function extractJournalRecords(journals) {
  const payload =
    journals?.data && !Array.isArray(journals.data) ? journals.data : journals
  const candidates = [
    payload?.rows,
    payload?.records,
    payload?.entries,
    payload?.journals,
    payload?.data,
    Array.isArray(journals?.data) ? journals.data : null,
  ]
  return candidates.find(Array.isArray) ?? []
}


    const journalPagination = extractJournalPagination(journals)
    const journalRecords = extractJournalRecords(journals)

    console.log('journalRecords = ', journalRecords)

    const journalRows = useMemo(
      () =>
        journalRecords.map((row, index) => {
          const dateValue = row.date ? dayjs(row.date) : null
          return {
            key: row.id ?? index,
            dateValue,
            date: dateValue ? dateValue.format(DATE_FORMAT) : '',
            debtor: `${row.Debtor.name}`,

            creditor: `${row.Creditor.name}`,
            particulars: row.particulars ?? '',
            amount: row.amount ?? '',
          }
        }),
      [journalRecords]
    )

    const journalTotal = Number(journalPagination?.totalRecords) || 0
    const journalPage = Number(journalPagination?.currentPage) || currentPage
    const journalPageSize = Number(journalPagination?.totalPerPage) || pageSize

    const TABLE_COLUMNS = [
    { title: 'Date', dataIndex: 'date', key: 'date' },
    { title: 'Debtor', dataIndex: 'debtor', key: 'debtor' },
    { title: 'Creditor', dataIndex: 'creditor', key: 'creditor' },
    { title: 'Particulars', dataIndex: 'particulars', key: 'particulars' },
    { title: 'Amount', dataIndex: 'amount', key: 'amount', align: 'right' },
    {
      title: 'Is Adjustment?',
      dataIndex: 'isAdjustment',
      key: 'isAdjustment',
      render: (text) => (text ? 'Yes' : ''),
    },
  ]

    
const PAGE_SIZE_OPTIONS = [
  { value: 10, label: '10' },
  { value: 20, label: '20' },
  { value: 50, label: '50' },
]
  return (
    <section className="accounts-by-id__panel accounts-by-id__table-panel">
      <div className="accounts-by-id__table-controls">
        <Flex gap={8} align="center" wrap="wrap">
          <DatePicker
            value={rangeStart}
            format={DATE_FORMAT}
            onChange={(value) => {
              if (!value) return
              setRangeStart(value)
              setCurrentPage(1)
            }}
            allowClear={false}
          />
          <span>-</span>
          <DatePicker
            value={rangeEnd}
            format={DATE_FORMAT}
            onChange={(value) => {
              if (!value) return
              setRangeEnd(value)
              setCurrentPage(1)
            }}
            allowClear={false}
          />
        </Flex>

        <Input
          className="accounts-by-id__search"
          placeholder="Search"
          prefix={<SearchOutlined />}
          value={searchText}
          onChange={(event) => {
            setSearchText(event.target.value)
            setCurrentPage(1)
          }}
          allowClear
        />
      </div>

      <Table
        columns={TABLE_COLUMNS}
        dataSource={journalRows}
        rowKey="key"
        pagination={false}
        size="middle"
        bordered
      />

      <div className="accounts-by-id__table-footer">
        <div className="accounts-by-id__pagination">
          <Pagination
            current={journalPage}
            pageSize={journalPageSize}
            total={journalTotal}
            showSizeChanger={false}
            showQuickJumper={false}
            onChange={(page) => setCurrentPage(page)}
          />
        </div>

        <div className="accounts-by-id__page-size">
          <Select
            value={pageSize}
            options={PAGE_SIZE_OPTIONS}
            onChange={(value) => {
              setPageSize(value)
              setCurrentPage(1)
            }}
            style={{ width: 72 }}
          />
        </div>
      </div>
    </section>
  )
}

export default JournalEntries
