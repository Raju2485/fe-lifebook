import { api } from '../../../services/api'

const getAccounts = api.injectEndpoints({
  endpoints: (build) => ({
    postJournalEntry: build.mutation({
      query: (data) => ({
        url: '/api/v1/post-journal-entry',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Journals', 'YearsAndMonths'],
    })
  }),
})

export const {
  useAccountsQuery
} = api

export const {
  usePostJournalEntryMutation,
} = getAccounts
