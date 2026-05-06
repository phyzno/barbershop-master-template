// কান্ট্রি কোড এবং তাদের স্পেসিফিক ফরম্যাটিং প্যাটার্ন
// 'X' রিপ্রেজেন্ট করবে একটি ডিজিটকে
export const COUNTRY_FORMATS = [
    { code: '+1', label: '+1 (US/CAN)', pattern: '(XXX) XXX-XXXX', maxLength: 10 },
    { code: '+44', label: '+44 (UK)', pattern: 'XXXX XXXXXX', maxLength: 10 },
    { code: '+61', label: '+61 (AUS)', pattern: 'XXX XXX XXX', maxLength: 9 }, 
    { code: '+353', label: '+353 (IRL)', pattern: 'XXX XXXXXX', maxLength: 9 },
    { code: '+49', label: '+49 (GER)', pattern: 'XXXX XXXXXXX', maxLength: 11 }, 
    { code: '+33', label: '+33 (FRA)', pattern: 'XX XX XX XX XX', maxLength: 10 },
    { code: '+34', label: '+34 (ESP)', pattern: 'XXX XX XX XX', maxLength: 9 },
    { code: '+39', label: '+39 (ITA)', pattern: 'XXX XXXXXXX', maxLength: 10 },
    { code: '+31', label: '+31 (NLD)', pattern: 'XX XXXXXXXX', maxLength: 10 },
    { code: '+880', label: '+880 (BAN)', pattern: 'XXXX-XXXXXX', maxLength: 10 } 
  ];
  
  /**
   * ভিজ্যুয়াল আউটপুটের জন্য (Footer, Inbox) - কান্ট্রি কোডসহ
   */
  export const formatPhoneNumber = (rawNumber, countryCode) => {
      if (!rawNumber) return "";
      
      const digitsOnly = rawNumber.replace(/\D/g, '');
      const countryConfig = COUNTRY_FORMATS.find(c => c.code === countryCode);
      
      if (!countryConfig || !countryConfig.pattern) return digitsOnly;
  
      let formattedResult = '';
      let digitIndex = 0;
      const pattern = countryConfig.pattern;
  
      for (let i = 0; i < pattern.length; i++) {
          if (digitIndex >= digitsOnly.length) break;
  
          if (pattern[i] === 'X') {
              formattedResult += digitsOnly[digitIndex];
              digitIndex++;
          } else if (pattern[i] === '0') {
              formattedResult += '0';
          } else {
              formattedResult += pattern[i]; 
          }
      }
      
      return `${countryCode} ${formattedResult}`;
  };

  /**
   * ইনপুট ফিল্ডের জন্য (Contact, Settings) - কান্ট্রি কোড ছাড়া
   */
  export const formatInputNumber = (rawNumber, countryCode) => {
    if (!rawNumber) return "";
    
    const digitsOnly = rawNumber.replace(/\D/g, '');
    const countryConfig = COUNTRY_FORMATS.find(c => c.code === countryCode);
    
    if (!countryConfig || !countryConfig.pattern) return digitsOnly;

    let formattedResult = '';
    let digitIndex = 0;
    const pattern = countryConfig.pattern;

    for (let i = 0; i < pattern.length; i++) {
        if (digitIndex >= digitsOnly.length) break;

        if (pattern[i] === 'X') {
            formattedResult += digitsOnly[digitIndex];
            digitIndex++;
        } else if (pattern[i] === '0') {
            formattedResult += '0';
        } else {
            formattedResult += pattern[i]; 
        }
    }
    
    // এখানে কান্ট্রি কোড যুক্ত করা হচ্ছে না
    return formattedResult; 
};
  
  /**
   * কলিং অ্যাপের জন্য কান্ট্রি কোডসহ পিওর নম্বর
   */
  export const getCallableNumber = (rawNumber, countryCode) => {
      if (!rawNumber) return "";
      const digitsOnly = rawNumber.replace(/\D/g, '');
      return `${countryCode}${digitsOnly}`; 
  };
  
  /**
   * ডাটাবেসে সেভ করার জন্য আনফরম্যাট ফাংশন
   */
  export const unformatPhoneNumber = (formattedNumber) => {
      if (!formattedNumber) return "";
      let digits = formattedNumber.replace(/\D/g, '');
      
      if (digits.startsWith('0')) {
          digits = digits.substring(1);
      }
      return digits;
  };