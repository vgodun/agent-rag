import * as yup from 'yup';

export const agentFormSchema = yup.object({
  name: yup
    .string()
    .required('Імʼя обовʼязкове')
    .max(128, 'Максимум 128 символів'),
  type: yup
    .string()
    .oneOf(['custom', 'template'] as const)
    .required('Тип обовʼязковий'),
  configText: yup
    .string()
    .required('Config обовʼязковий')
    .test('is-json', 'Невалідний JSON', (value) => {
      try {
        JSON.parse(value || '{}');
        return true;
      } catch {
        return false;
      }
    }),
}).required();
