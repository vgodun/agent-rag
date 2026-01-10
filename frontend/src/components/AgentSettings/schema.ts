import * as yup from 'yup';

/**
 * Configuration edit form validation schema
 */
export const agentConfigEditFormSchema = yup.object({
  command_prefix: yup
    .string()
    .min(1, 'Префікс не може бути порожним')
    .max(10, 'Префікс не може перевищувати 10 символів')
    .required('Префікс команди обов\'язковий'),
  integrations_enabled: yup
    .array()
    .of(yup.string().oneOf(['rag', 'calendar', 'trello']))
    .min(1, 'Потрібна принаймні одна інтеграція')
    .test('has-rag', 'RAG інтеграція обов\'язкова', (value) => {
      return value?.includes('rag') ?? false;
    })
    .required('Інтеграції обов\'язкові'),
});

/**
 * Chat input validation schema
 */
export const chatInputSchema = yup.object({
  message: yup
    .string()
    .min(1, 'Повідомлення не може бути порожним')
    .max(4000, 'Повідомлення не може перевищувати 4000 символів')
    .required('Повідомлення обов\'язкове'),
});

/**
 * Validation schemas for integration selector
 */
export const integrationSelectorSchema = yup.object({
  selected: yup
    .array()
    .of(yup.string().oneOf(['rag', 'calendar', 'trello']))
    .min(1, 'Виберіть принаймні одну інтеграцію'),
});
