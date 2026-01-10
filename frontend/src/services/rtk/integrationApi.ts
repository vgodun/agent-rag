import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { IntegrationListResponse } from '../../models/integration';

export const integrationApi = createApi({
  reducerPath: 'integrationApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'http://localhost:8000/api' }),
  endpoints: (builder) => ({
    listIntegrations: builder.query<IntegrationListResponse, void>({
      query: () => ({ url: 'integrations' }),
    }),
  }),
});

export const { useListIntegrationsQuery } = integrationApi;
