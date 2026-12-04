import {
  Typography,
  Button,
  Spin,
  Checkbox,
  Divider,
  Tabs,
  Menu,
  Switch,
  Flex,
  Segmented,
  Layout,
  Dropdown,
} from 'antd'
const { Sider, Content } = Layout
import { useSearchParams } from 'react-router-dom'
import {
  ReloadOutlined,
  LinkOutlined,
  MailOutlined,
  CalendarOutlined,
  AppstoreOutlined,
  SettingOutlined,
  SunOutlined,
  MoonOutlined,
  EditOutlined,
  FilePdfOutlined,
  FileTextOutlined,
} from '@ant-design/icons'
import './Reports.scss'
import { JournalEntries } from './Journals'
import { Ledger } from './Ledger.jsx'
import { TrialBalance } from './TrialBalance.jsx'
import { ProfitAndLoss } from './ProfitAndLoss'
import { BalanceSheet } from './BalanceSheet'
import { TradingAccount } from './TradingAccount.jsx'
import { CashFlow } from './CashFlow.jsx'
import { PDF } from './Pdf'
import {
  useFinalAccountsQuery,
  useLazyFinalAccountsQuery,
  useLazyGenerateAccountsQuery,
  useGetKeysAndLabelsQuery,
} from '../services/apiSlice'

import { useState } from 'react'
import { useShowMessage } from '../../../hooks/useShowMessage.js'

export function Reports() {
  const [activeKey, setActiveKey] = useState('journals')
    const [size] = useState('medium')
const [reportType, setReportType] = useState('text')
  const { showMessage } = useShowMessage()
  const [searchParams] = useSearchParams()
  const OrgId = searchParams.get('OrgId')
  const YearsM_Id = searchParams.get('YearsM_Id')
  const MonthsM_Id = searchParams.get('MonthsM_Id')
  const hasReportParams = Boolean(OrgId && YearsM_Id && MonthsM_Id)

  const { isLoading, data: finalAccountsData } = useFinalAccountsQuery(
    { OrgId, YearsM_Id, MonthsM_Id },
    { refetchOnMountOrArgChange: true, skip: !hasReportParams }
  )

  console.log('finalAccountsData = ', finalAccountsData?.data?.jsonData)
  const [
    generateAccounts,
    { isFetching: generateAccountsLoading },
  ] = useLazyGenerateAccountsQuery()
  const [
    fetchLedgerReport,
    { isFetching: isLedgerLoading },
  ] = useLazyFinalAccountsQuery()
  const [ledgerDetails, setLedgerDetails] = useState({})

const { data: keysAndLabelsData } = useGetKeysAndLabelsQuery({
  apiEndpoint: '/api/v1/get-accounting-reports',
})
  
  const handleGenerateReports = async () => {
    if (!hasReportParams) {
      showMessage({ type: 'error', content: 'Missing report filters' })
      return
    }

    try {
      const res = await generateAccounts({
        OrgId: OrgId,
        YearsM_Id: YearsM_Id,
        MonthsM_Id: MonthsM_Id,
      }).unwrap()

      showMessage({
        type: 'success',
        content: res?.msg ?? res?.message ?? 'Reports generated successfully',
      })
    } catch (err) {
      showMessage({
        type: 'error',
        content:
          err?.data?.msg ??
          err?.data?.message ??
          'Failed to generate reports',
      })
    }
  }

  const handleClick = async ({ key }) => {
    setActiveKey(key)
    const ledger = finalAccountsData?.data?.jsonData?.ledgers?.find(
      (item) => item.name === key
    )
    if (!ledger?.AccountId) return

    try {
      const res = await fetchLedgerReport({
        OrgId: ledger.OrgId ?? OrgId,
        YearsM_Id: ledger.YearsM_Id ?? YearsM_Id,
        MonthsM_Id: ledger.MonthsM_Id ?? MonthsM_Id,
        AccountId: ledger.AccountId,
      }).unwrap()

      const detailedLedger =
        res?.data?.jsonData?.ledgers?.[0] ??
        res?.data?.jsonData?.ledger ??
        res?.data ??
        ledger

      setLedgerDetails((current) => ({
        ...current,
        [key]: detailedLedger,
      }))
    } catch (err) {
      showMessage({
        type: 'error',
        content:
          err?.data?.msg ??
          err?.data?.message ??
          'Failed to load ledger',
      })
    }
  }

  const allContents = {}

  const visibleItems = [    
    {
      key: 'journals',
      label: keysAndLabelsData?.data?.journals,
    },
  ]

  allContents.journals = <JournalEntries journals={finalAccountsData?.data?.jsonData?.journals} />

  const ledgers = {
    key: 'ledgers',
    label: keysAndLabelsData?.data?.ledgers,
    children: []
  }

  finalAccountsData?.data?.jsonData?.ledgers.length > 0 && finalAccountsData?.data?.jsonData?.ledgers.forEach(item => {
    ledgers.children.push({
      key: item.name,
      label: item.name,
      OrgId: item.OrgId,
      YearsM_Id: item.YearsM_Id,
      MonthsM_Id: item.MonthsM_Id,
      AccountId: item.AccountId
    })
    
    allContents[item.name] = (
      <Ledger ledger={ledgerDetails[item.name] ?? item} />
    )
  })
  visibleItems.push(ledgers);

  visibleItems.push({
    key: 'trialBalance',
    label: keysAndLabelsData?.data?.trialBalance,
  })
  allContents['trialBalance'] = <TrialBalance trialBalance={finalAccountsData?.data?.jsonData?.trialBalance} />

  visibleItems.push({
    key: 'tradingAccount',
    label: keysAndLabelsData?.data?.tradingAccount,
  })
  allContents['tradingAccount'] = (
    <TradingAccount
      tradingAccount={finalAccountsData?.data?.jsonData?.tradingAccount}
    />
  )
  visibleItems.push({
    key: 'pAndLAccount',
    label: keysAndLabelsData?.data?.pAndLAccount,
  })
  allContents['pAndLAccount'] = (
    <ProfitAndLoss
      profitAndLoss={finalAccountsData?.data?.jsonData?.pAndLAccount}
    />
  )
  
  visibleItems.push({
    key: 'balanceSheet',
    label: keysAndLabelsData?.data?.balanceSheet,
  })
  allContents['balanceSheet'] = (
    <BalanceSheet
      balanceSheet={finalAccountsData?.data?.jsonData?.balanceSheet}
    />
  )

  visibleItems.push({
    key: 'cashFlowStatement',
    label: keysAndLabelsData?.data?.cashFlowStatement,
  })
  allContents['cashFlowStatement'] = (
    <CashFlow
      cashFlow={finalAccountsData?.data?.jsonData?.cashFlowStatement}
    />
  )

  const showLoadingMask =
    isLoading || generateAccountsLoading || isLedgerLoading
  
  const handleReportTypeChange = (value) => {
    console.log('handleReportTypeChange value = ', value)
    setReportType(value)
  }

  return (
    <>
      {showLoadingMask ? (
        <div className="reports-loading-mask">
          <Spin size="large" />
        </div>
      ) : null}
      <Flex gap="small" align="flex-start" justify="space-between" horizontal>
        <Segmented
          size={size}
          shape="round"
          options={[
            { value: 'text', label: 'Text', icon: <FileTextOutlined /> },
            { value: 'pdf', label: 'PDF', icon: <FilePdfOutlined /> },
          ]}
          onChange={handleReportTypeChange}
        />{' '}
        <Divider vertical />
        <Button
          size="large"
          shape="round"
          icon={<ReloadOutlined />}
          onClick={handleGenerateReports}
          loading={generateAccountsLoading}
          disabled={!hasReportParams || generateAccountsLoading}
        />
      </Flex>
      <br />
      {reportType == 'text' &&
        (<Flex gap="small" align="flex-start" horizontal>
          <Menu
            mode="vertical"
            items={visibleItems}
            onClick={handleClick}
            className="reports-side-menu"
            popupClassName="reports-submenu-popup"
          />
          <div style={{ marginTop: 16, textAlign: 'center', width: '100%' }}>{allContents[activeKey]}</div>{' '}
        </Flex>)
      }
      {reportType == 'pdf' && 
        (<PDF document={finalAccountsData?.data?.Document} />)
      
      }
    </>
  )
}
