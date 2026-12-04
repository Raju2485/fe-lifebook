import { useEffect, useState } from 'react'
import { Empty, Spin } from 'antd'
import { API_BASE_URL, getAuthTokens } from '../../../utils/authSession'

function resolvePdfUrl(doc) {
  const raw = doc?.url
  if (!raw) return ''
  if (/^https?:\/\//i.test(raw)) return raw

  const fileName = doc.name || raw.split(/[/\\]/).pop()
  const container = doc.container || 'uploads'
  const base = API_BASE_URL.endsWith('/') ? API_BASE_URL : `${API_BASE_URL}/`
  return `${base}${container}/${encodeURIComponent(fileName)}`
}

export function PDF({ document }) {
  const [viewerUrl, setViewerUrl] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const sourceUrl = resolvePdfUrl(document)
    if (!sourceUrl) {
      setViewerUrl('')
      return
    }

    let objectUrl
    let cancelled = false

    async function loadPdf() {
      setLoading(true)
      try {
        const { accessToken } = getAuthTokens()
        const response = await fetch(sourceUrl, {
          headers: accessToken
            ? { authorization: `Bearer ${accessToken}` }
            : {},
        })
        if (!response.ok) throw new Error('Failed to load PDF')
        const blob = await response.blob()
        objectUrl = URL.createObjectURL(
          blob.type === 'application/pdf'
            ? blob
            : new Blob([blob], { type: 'application/pdf' })
        )
        if (!cancelled) setViewerUrl(objectUrl)
      } catch {
        if (!cancelled) setViewerUrl(sourceUrl)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadPdf()

    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [document])

  if (!document?.url) {
    return <Empty description="No PDF available" />
  }

  return (
    <div className="reports-pdf">
      {loading ? (
        <div className="reports-pdf__loading">
          <Spin size="large" />
        </div>
      ) : null}
      {viewerUrl ? (
        <iframe
          title={document.originalName || document.name || 'PDF'}
          src={viewerUrl}
          className="reports-pdf__frame"
        />
      ) : null}
    </div>
  )
}

export default PDF
