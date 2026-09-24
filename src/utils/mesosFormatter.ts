const EOK = 100_000_000 // 1억
const MAN = 10_000 // 1만

/** 1,234,567 형태의 천 단위 쉼표 문자열로 변환 (반올림된 정수 기준) */
export function formatWithCommas(value: number): string {
  const rounded = Math.round(value)
  return rounded.toLocaleString('en-US')
}

/** 부호를 붙인 천 단위 쉼표 표기: +1,234 / -1,234 */
export function formatSigned(value: number): string {
  const rounded = Math.round(value)
  return rounded >= 0 ? `+${formatWithCommas(rounded)}` : formatWithCommas(rounded)
}

/**
 * 한국식 억/만 단위 축약 표시.
 * formatMesos(5800000) -> "580만"
 * formatMesos(123450000) -> "1억 2,345만"
 * formatMesos(9500) -> "9,500" (1만 미만은 그대로 표시)
 */
export function formatMesos(value: number): string {
  const sign = value < 0 ? '-' : ''
  const abs = Math.abs(value)

  if (abs >= EOK) {
    const eok = Math.floor(abs / EOK)
    const manRemainder = Math.round((abs % EOK) / MAN)
    if (manRemainder === 0) return `${sign}${eok}억`
    return `${sign}${eok}억 ${formatWithCommas(manRemainder)}만`
  }

  if (abs >= MAN) {
    const manValue = Math.round((abs / MAN) * 10) / 10
    const display = Number.isInteger(manValue) ? manValue.toString() : manValue.toFixed(1)
    return `${sign}${display}만`
  }

  return `${sign}${formatWithCommas(abs)}`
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
