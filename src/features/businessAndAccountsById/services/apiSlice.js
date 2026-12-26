import { api } from '../../../services/api'

const getAccounts = api.injectEndpoints({
  endpoints: (build) => ({
    createAccount: build.mutation({
      query: (data) => ({
        url: '/api/v1/create-accounts',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Accounts', 'Users'],
    }),
    // postJournalEntry: build.mutation({
    //   query: (data) => ({
    //     url: '/api/v1/post-journal-entry',
    //     method: 'POST',
    //     body: data,
    //   }),
    //   invalidatesTags: ['Journals', 'YearsAndMonths'],
    // }),
    bulkUpload: build.mutation({
      query: ({ file, OrgId }) => {
        const formData = new FormData()
        formData.append('file', file)
        if (OrgId) formData.append('OrgId', OrgId)
        // return {
        return {
          url: '/api/v1/import-journals-from-excel',
          method: 'POST',
          body: formData,
          formData: true,
        }
        // }
      },
      invalidatesTags: ['Journals', 'YearsAndMonths'],
    }),
  }),
})
export const {
  useAccCategoriesQuery,
  useRolesQuery,
  useNonAccountUsersQuery,
  useAccountsQuery,
  useLazyIsUserExistsQuery,
  useLazyIsAccountExistsQuery,
  useJournalsQuery,
  useLazyBulkUploadTemplateQuery,
  useGetYearsAndMonthsQuery,
} = api
export const {
  useCreateAccountMutation,
  // usePostJournalEntryMutation,
  useBulkUploadMutation,
} = getAccounts
