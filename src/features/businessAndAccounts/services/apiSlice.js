import { api } from '../../../services/api'

const businessAndAccountsApi = api.injectEndpoints({
  endpoints: (build) => ({
    orgs: build.query({
      query: (name) => ({
        url: '/api/v1/get-organizations',
        method: 'GET',
        params: name,
      }),
      providesTags: ['Organizations'],
    }),
    createOrg: build.mutation({
      query: (data) => ({
        url: '/api/v1/create-organization',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Organizations'],
    }),
    types: build.query({
      query: (name) => ({
        url: '/api/v1/get-types',
        method: 'GET',
        params: name,
      }),
    }),
  }),
})

export const { useOrgsQuery, useCreateOrgMutation, useTypesQuery } = businessAndAccountsApi
