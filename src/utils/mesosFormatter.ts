const EOK = 100_000_000 // 1억
const MAN = 10_000 // 1만

/** 반올림 결과가 -0이면 0으로 바꾼다 (-0은 toLocaleString에서 "-0"으로 찍힌다) */
const roundInt = (value: number) => Math.round(value) || 0

/** 1,234,567 형태의 천 단위 쉼표 문자열로 변환 (반올림된 정수 기준) */
export function formatWithCommas(value: number): string {
  return roundInt(value).toLocaleString('en-US')
}

/** 부호를 붙인 천 단위 쉼표 표기: +1,234 / -1,234 */
export function formatSigned(value: number): string {
  const rounded = roundInt(value)
  return rounded >= 0 ? `+${formatWithCommas(rounded)}` : formatWithCommas(rounded)
}

/** 부호를 붙인 퍼센트 (소수 둘째 자리): +5.36% / -0.37% */
export function formatSignedPercent(value: number): string {
  const rounded = Math.round(value * 100) / 100 || 0
  return `${rounded >= 0 ? '+' : ''}${rounded.toFixed(2)}%`
}

/** 확률(0~1)을 퍼센트로: 0.998095 -> "99.8%". 0/1이 아닌데 반올림하면 0%·100%가 되는 값은 미만/초과로 표시 */
export function formatProbability(prob: number): string {
  if (prob <= 0) return '0%'
  if (prob >= 1) return '100%'
  const percent = prob * 100
  if (percent < 0.05) return '0.1% 미만'
  if (percent >= 99.95) return '99.9% 초과'
  return `${(Math.round(percent * 10) / 10).toLocaleString('en-US', { maximumFractionDigits: 1 })}%`
}

const SUPERSCRIPT_DIGITS = '⁰¹²³⁴⁵⁶⁷⁸⁹'

/** 아주 작은 확률을 log10 값으로 받아 "약 4×10⁻¹²" 형태로 표시 (확률 자체로는 0으로 뭉개지는 경우용) */
export function formatTinyProbability(log10: number): string {
  if (log10 > -4) return formatProbability(10 ** log10)
  let exponent = Math.floor(log10)
  let mantissa = Math.round(10 ** (log10 - exponent))
  if (mantissa === 10) {
    mantissa = 1
    exponent += 1
  }
  const superscript = String(-exponent)
    .split('')
    .map((d) => SUPERSCRIPT_DIGITS[Number(d)])
    .join('')
  return `약 ${mantissa}×10⁻${superscript}`
}

/**
 * 한국식 억/만 단위 축약 표시.
 * formatMesos(5800000) -> "580만"
 * formatMesos(12345678) -> "1,234.6만"
 * formatMesos(123450000) -> "1억 2,345만"
 * formatMesos(9500) -> "9,500" (1만 미만은 그대로 표시)
 */
export function formatMesos(value: number): string {
  const abs = Math.abs(value)
  // 반올림한 뒤에 억/만 단위를 정해야 99,999,999가 "10000만"으로 찍히지 않는다
  const tenthsOfMan = Math.round((abs / MAN) * 10)

  let body: string
  if (tenthsOfMan >= (EOK / MAN) * 10) {
    const totalMan = Math.round(abs / MAN)
    const eok = Math.floor(totalMan / (EOK / MAN))
    const man = totalMan % (EOK / MAN)
    body = man === 0 ? `${eok}억` : `${eok}억 ${formatWithCommas(man)}만`
  } else if (abs >= MAN) {
    body = `${(tenthsOfMan / 10).toLocaleString('en-US', { maximumFractionDigits: 1 })}만`
  } else {
    body = formatWithCommas(abs)
  }

  return value < 0 && body !== '0' ? `-${body}` : body
}

/**
 * 사용자 입력 문자열("920,000", "920000", " 920,000원 " 등)을 숫자로 파싱.
 * 숫자가 아닌 문자는 모두 제거하고, 빈 문자열이면 null을 반환한다.
 * 음수는 허용하지 않는다.
 */
export function parseMesosInput(raw: string): number | null {
  const digitsOnly = raw.replace(/[^0-9]/g, '')
  if (digitsOnly === '') return null
  const value = Number(digitsOnly)
  return Number.isFinite(value) ? value : null
}

/**
 * "만" 단위 입력 문자열에서 숫자와 소수점 하나만 남긴다 (쉼표 등은 무시).
 * 타이핑 도중("577.") 상태도 그대로 보존해야 하므로 반올림/포맷은 하지 않는다.
 */
export function sanitizeManInputText(raw: string): string {
  let seenDot = false
  let result = ''
  for (const ch of raw) {
    if (ch >= '0' && ch <= '9') {
      result += ch
    } else if (ch === '.' && !seenDot) {
      seenDot = true
      result += ch
    }
  }
  return result
}

/**
 * "만" 단위 가격 입력 파싱. 소수점도 허용해서 천 메소 단위까지 표현할 수 있다.
 * 예: "577" -> 5,770,000 / "577.5" -> 5,775,000 / "92.3" -> 923,000
 * 빈 문자열이거나 숫자가 없으면 null.
 */
export function parseManInput(raw: string): number | null {
  const sanitized = sanitizeManInputText(raw)
  if (sanitized === '' || sanitized === '.') return null
  const manUnits = Number(sanitized)
  if (!Number.isFinite(manUnits)) return null
  return Math.round(manUnits * MAN)
}

/**
 * 실제 메소 금액을 "만" 단위 입력창에 표시할 문자열로 변환.
 * formatManInputValue(5770000) -> "577"
 * formatManInputValue(5775000) -> "577.5"
 * formatManInputValue(12340000) -> "1,234"
 */
export function formatManInputValue(mesos: number): string {
  const manUnits = Math.round((mesos / MAN) * 10000) / 10000 // 부동소수점 오차 제거
  const [intPart, decPart] = manUnits.toString().split('.')
  const withCommas = Number(intPart).toLocaleString('en-US')
  return decPart ? `${withCommas}.${decPart}` : withCommas
}
