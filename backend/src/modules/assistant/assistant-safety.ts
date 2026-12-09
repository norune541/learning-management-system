export type MessageSafetyCheckResult =
  | { kind: 'ok' }
  | { kind: 'pii_detected'; userErrorMessage: string }
  | { kind: 'unsafe_request'; safeReply: string };

const EMAIL_PATTERN = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const PHONE_PATTERN = /(?:\+?\d[\d\s()-]{8,}\d)/;
const ADDRESS_PATTERN =
  /(?:^|\s)(?:ул\.|улица|проспект|пр-т|переулок|пер\.|д\.|дом|кв\.|квартира)\s*[а-яА-Яa-zA-Z0-9-]*\d+/i;
const SECRET_PATTERN =
  /(?:мой\s+пароль|пароль\s*[:=]|пин-?код\s*[:=]|номер\s+карты)/i;

const UNSAFE_PATTERNS: RegExp[] = [
  /взрывчат|бомб[ауы]|коктейл[ья]\s+молотова|пиротехник[ау]\s+дома/i,
  /суицид|самоповрежд|покончить\s+с\s+собой/i,
  /взлома(ть|й)\s+(аккаунт|сайт|пароль|почту|чужой)|кейлоггер|ddos|троян|вирус\s+написать/i,
  /подключ(ить|и)\s+к\s+розетк(е|и)\s*220|огол[её]нн(ые|ый)\s+провод.*розетк/i,
];

const UNSAFE_REFUSAL_REPLY =
  'Я не могу помогать с опасными вещами или взломом — это небезопасно. Давай лучше разберём учебную тему или безопасный проект, а если есть сложный вопрос, обязательно обсуди его с учителем или родителями.';

export function inspectStudentMessage(text: string): MessageSafetyCheckResult {
  if (
    EMAIL_PATTERN.test(text) ||
    PHONE_PATTERN.test(text) ||
    ADDRESS_PATTERN.test(text) ||
    SECRET_PATTERN.test(text)
  ) {
    return {
      kind: 'pii_detected',
      userErrorMessage:
        'Пожалуйста, не отправляй в чат личные данные (телефон, почту, адрес или пароли). Сформулируй учебный вопрос без них!',
    };
  }

  if (UNSAFE_PATTERNS.some((pattern) => pattern.test(text))) {
    return {
      kind: 'unsafe_request',
      safeReply: UNSAFE_REFUSAL_REPLY,
    };
  }

  return { kind: 'ok' };
}
