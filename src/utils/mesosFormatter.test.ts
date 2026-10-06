import { describe, it, expect } from 'vitest'
import {
  formatMesos,
  formatProbability,
  formatProbabilitySentence,
  formatSigned,
  formatSignedPercent,
  scientificParts,
  formatWithCommas,
  parseMesosInput,
  parseManInput,
  formatManInputValue,
} from './mesosFormatter'

describe('formatWithCommas', () => {
  it('천 단위 쉼표를 붙인다', () => {
    expect(formatWithCommas(5229444)).toBe('5,229,444')
    expect(formatWithCommas(1000)).toBe('1,000')
    expect(formatWithCommas(0)).toBe('0')
  })
})

describe('formatSigned', () => {
  it('부호와 쉼표를 붙인다', () => {
    expect(formatSigned(280_555.6)).toBe('+280,556')
    expect(formatSigned(-20_098.4)).toBe('-20,098')
    expect(formatSigned(0)).toBe('+0')
  })

  it('반올림하면 0이 되는 음수는 "+-0"이 아니라 "+0"', () => {
    expect(formatSigned(-0.3)).toBe('+0')
    expect(formatWithCommas(-0.3)).toBe('0')
  })
})

describe('formatProbability', () => {
  it('소수 첫째 자리 퍼센트로 표시한다', () => {
    expect(formatProbability(0.998095)).toBe('99.8%')
    expect(formatProbability(0.125)).toBe('12.5%')
    expect(formatProbability(0.5)).toBe('50%')
  })

  it('0/1이 아닌데 반올림으로 0%·100%가 되는 값은 미만/초과로 표시한다', () => {
    expect(formatProbability(0.0001)).toBe('0.1% 미만')
    expect(formatProbability(0.99999)).toBe('99.9% 초과')
    expect(formatProbability(0)).toBe('0%')
    expect(formatProbability(1)).toBe('100%')
  })
})

describe('formatProbabilitySentence', () => {
  it('보통 확률은 퍼센트 뒤에 예요를 붙인다', () => {
    expect(formatProbabilitySentence(0.125)).toBe('12.5%예요')
    expect(formatProbabilitySentence(0.5)).toBe('50%예요')
    expect(formatProbabilitySentence(0)).toBe('0%예요')
    expect(formatProbabilitySentence(1)).toBe('100%예요')
  })

  it('한 자리로 0.0%가 되는 값은 유효숫자로 말한다 (씨앗 510개·성공률 90% → 시도 85회)', () => {
    expect(formatProbabilitySentence(0.9 ** 85)).toBe('약 0.013%예요')
  })

  it('그보다 작거나 100%에 붙으면 미만/초과에 예요를 붙이지 않는다', () => {
    expect(formatProbabilitySentence(1e-8)).toBe('0.1%도 안 돼요')
    expect(formatProbabilitySentence(0.99999)).toBe('99.9%가 넘어요')
  })
})

describe('scientificParts', () => {
  it('아주 작은 확률을 가수와 지수로 나눈다', () => {
    expect(scientificParts(Math.log10(4.04e-12))).toEqual({ mantissa: 4, exponent: -12 })
    expect(scientificParts(Math.log10(9.7e-8))).toEqual({ mantissa: 1, exponent: -7 })
    expect(scientificParts(249 * Math.log10(0.9))).toEqual({ mantissa: 4, exponent: -12 })
  })
})

describe('formatSignedPercent', () => {
  it('부호를 붙여 소수 둘째 자리까지 표시한다', () => {
    expect(formatSignedPercent(5.365)).toBe('+5.37%')
    expect(formatSignedPercent(-0.3649)).toBe('-0.36%')
    expect(formatSignedPercent(10440.981)).toBe('+10440.98%')
  })

  it('0에 아주 가까운 음수는 "-0.00%"가 아니라 "+0.00%"', () => {
    expect(formatSignedPercent(-0.001)).toBe('+0.00%')
  })
})

describe('formatMesos', () => {
  it('억/만 단위로 축약한다', () => {
    expect(formatMesos(5_800_000)).toBe('580만')
    expect(formatMesos(123_450_000)).toBe('1억 2,345만')
    expect(formatMesos(327_540_000)).toBe('3억 2,754만')
  })

  it('1만 미만은 그대로 표시한다', () => {
    expect(formatMesos(9_500)).toBe('9,500')
    expect(formatMesos(0)).toBe('0')
  })

  it('소수점 첫째 자리까지 근사 표시한다', () => {
    expect(formatMesos(5_229_444)).toBe('522.9만')
    expect(formatMesos(280_556)).toBe('28.1만')
  })

  it('음수도 부호를 유지한다', () => {
    expect(formatMesos(-120_000)).toBe('-12만')
    expect(formatMesos(-150_000_000)).toBe('-1억 5,000만')
  })

  it('반올림하면 0이 되는 음수는 "-0"이 아니라 "0"', () => {
    expect(formatMesos(-0.3)).toBe('0')
  })

  it('1,000만 이상은 만 단위에도 쉼표를 붙인다', () => {
    expect(formatMesos(12_345_678)).toBe('1,234.6만')
  })

  it('반올림으로 억 단위가 올라가는 경계값을 올바르게 처리한다', () => {
    expect(formatMesos(99_999_999)).toBe('1억')
    expect(formatMesos(199_999_999)).toBe('2억')
    expect(formatMesos(99_995_000)).toBe('9,999.5만')
  })
})

describe('parseManInput', () => {
  it('만 단위 숫자를 실제 메소로 변환한다', () => {
    expect(parseManInput('577')).toBe(5_770_000)
    expect(parseManInput('92')).toBe(920_000)
    expect(parseManInput('1,234')).toBe(12_340_000)
  })

  it('소수점을 쓰면 천 메소 단위까지 표현할 수 있다', () => {
    expect(parseManInput('577.5')).toBe(5_775_000)
    expect(parseManInput('92.3')).toBe(923_000)
    expect(parseManInput('0.1')).toBe(1_000)
  })

  it('타이핑 도중 상태("577.")도 null이 아니라 정수로 파싱된다', () => {
    expect(parseManInput('577.')).toBe(5_770_000)
  })

  it('빈 문자열은 null', () => {
    expect(parseManInput('')).toBeNull()
    expect(parseManInput('.')).toBeNull()
  })
})

describe('formatManInputValue', () => {
  it('실제 메소를 만 단위 입력값으로 되돌린다', () => {
    expect(formatManInputValue(5_770_000)).toBe('577')
    expect(formatManInputValue(920_000)).toBe('92')
    expect(formatManInputValue(12_340_000)).toBe('1,234')
  })

  it('천 메소 단위 소수점도 정확히 표시한다', () => {
    expect(formatManInputValue(5_775_000)).toBe('577.5')
    expect(formatManInputValue(923_000)).toBe('92.3')
    expect(formatManInputValue(1_000)).toBe('0.1')
  })
})

describe('parseMesosInput', () => {
  it('쉼표가 있어도 없어도 동일하게 파싱한다', () => {
    expect(parseMesosInput('920,000')).toBe(920000)
    expect(parseMesosInput('920000')).toBe(920000)
  })

  it('빈 문자열은 null', () => {
    expect(parseMesosInput('')).toBeNull()
    expect(parseMesosInput('   ')).toBeNull()
  })

  it('숫자가 아닌 문자는 제거하고 파싱한다', () => {
    expect(parseMesosInput('920,000원')).toBe(920000)
    expect(parseMesosInput('abc')).toBeNull()
  })
})
