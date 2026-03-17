/**
 * Converts a number to its Indian currency word representation (Rupees and Paise)
 */
export function numberToWords(num: number): string {
    const a = ['', 'one ', 'two ', 'three ', 'four ', 'five ', 'six ', 'seven ', 'eight ', 'nine ', 'ten ', 'eleven ', 'twelve ', 'thirteen ', 'fourteen ', 'fifteen ', 'sixteen ', 'seventeen ', 'eighteen ', 'nineteen '];
    const b = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

    function inWords(n: number): string {
        const nStr = n.toString();
        if (nStr.length > 9) return 'overflow';
        const nArray = ('000000000' + nStr).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
        if (!nArray) return '';
        let str = '';
        str += (Number(nArray[1]) != 0) ? (a[Number(nArray[1])] || b[Number(nArray[1][0])] + ' ' + a[Number(nArray[1][1])]) + 'crore ' : '';
        str += (Number(nArray[2]) != 0) ? (a[Number(nArray[2])] || b[Number(nArray[2][0])] + ' ' + a[Number(nArray[2][1])]) + 'lakh ' : '';
        str += (Number(nArray[3]) != 0) ? (a[Number(nArray[3])] || b[Number(nArray[3][0])] + ' ' + a[Number(nArray[3][1])]) + 'thousand ' : '';
        str += (Number(nArray[4]) != 0) ? (a[Number(nArray[4])] || b[Number(nArray[4][0])] + ' ' + a[Number(nArray[4][1])]) + 'hundred ' : '';
        str += (Number(nArray[5]) != 0) ? ((str != '') ? 'and ' : '') + (a[Number(nArray[5])] || b[Number(nArray[5][0])] + ' ' + a[Number(nArray[5][1])]) : '';
        return str.trim();
    }

    const mainNumber = Math.floor(num);
    const decimalPart = Math.round((num - mainNumber) * 100);

    let result = inWords(mainNumber) + ' rupees';
    if (decimalPart > 0) {
        result += ' and ' + inWords(decimalPart) + ' paise';
    }
    result += ' only';

    // Capitalize first letter
    return result.charAt(0).toUpperCase() + result.slice(1);
}

/**
 * Calculates the rounding off value to reach the nearest integer
 */
export function calculateRounding(total: number): { roundedTotal: number; roundingOff: number } {
    const roundedTotal = Math.round(total);
    const roundingOff = roundedTotal - total;
    return { roundedTotal, roundingOff };
}
