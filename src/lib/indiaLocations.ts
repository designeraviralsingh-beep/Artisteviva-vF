export interface IndianStateEntry {
  name: string;
  pinPrefixes: string[];
  cities: string[];
}

export const INDIAN_STATES: IndianStateEntry[] = [
  {
    name: 'Andhra Pradesh',
    pinPrefixes: ['51', '52', '53'],
    cities: [
      'Visakhapatnam', 'Vijayawada', 'Guntur', 'Nellore', 'Kurnool',
      'Tirupati', 'Rajahmundry', 'Kakinada', 'Kadapa', 'Anantapur',
      'Eluru', 'Ongole', 'Vizianagaram', 'Srikakulam', 'Chittoor', 'Amaravati',
    ],
  },
  {
    name: 'Arunachal Pradesh',
    pinPrefixes: ['790', '791', '792'],
    cities: ['Itanagar', 'Naharlagun', 'Pasighat', 'Tawang', 'Ziro', 'Bomdila', 'Tezu', 'Along'],
  },
  {
    name: 'Assam',
    pinPrefixes: ['78'],
    cities: [
      'Guwahati', 'Silchar', 'Dibrugarh', 'Jorhat', 'Nagaon', 'Tinsukia',
      'Tezpur', 'Bongaigaon', 'Sivasagar', 'Karimganj', 'Goalpara',
    ],
  },
  {
    name: 'Bihar',
    pinPrefixes: ['80', '81', '82', '84', '85'],
    cities: [
      'Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur', 'Purnia', 'Darbhanga',
      'Bihar Sharif', 'Arrah', 'Begusarai', 'Katihar', 'Munger', 'Chhapra', 'Saharsa',
    ],
  },
  {
    name: 'Chandigarh',
    pinPrefixes: ['160', '16'],
    cities: ['Chandigarh', 'Manimajra'],
  },
  {
    name: 'Chhattisgarh',
    pinPrefixes: ['49'],
    cities: [
      'Raipur', 'Bhilai', 'Bilaspur', 'Korba', 'Durg', 'Rajnandgaon',
      'Jagdalpur', 'Ambikapur', 'Raigarh', 'Dhamtari',
    ],
  },
  {
    name: 'Dadra and Nagar Haveli and Daman and Diu',
    pinPrefixes: ['396', '362'],
    cities: ['Silvassa', 'Daman', 'Diu', 'Vapi'],
  },
  {
    name: 'Delhi',
    pinPrefixes: ['11'],
    cities: [
      'New Delhi', 'Central Delhi', 'South Delhi', 'North Delhi', 'East Delhi',
      'West Delhi', 'Dwarka', 'Rohini', 'Saket', 'Hauz Khas', 'Karol Bagh', 'Pitampura',
    ],
  },
  {
    name: 'Goa',
    pinPrefixes: ['403'],
    cities: ['Panaji', 'Margao', 'Vasco da Gama', 'Mapusa', 'Ponda', 'Calangute', 'Candolim'],
  },
  {
    name: 'Gujarat',
    pinPrefixes: ['36', '37', '38', '39'],
    cities: [
      'Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar', 'Jamnagar',
      'Gandhinagar', 'Junagadh', 'Anand', 'Navsari', 'Morbi', 'Nadiad', 'Bharuch', 'Vapi', 'Bhuj',
    ],
  },
  {
    name: 'Haryana',
    pinPrefixes: ['12', '13'],
    cities: [
      'Gurugram', 'Faridabad', 'Panipat', 'Ambala', 'Karnal', 'Hisar',
      'Rohtak', 'Sonipat', 'Panchkula', 'Yamunanagar', 'Bhiwani', 'Rewari', 'Kurukshetra',
    ],
  },
  {
    name: 'Himachal Pradesh',
    pinPrefixes: ['17'],
    cities: [
      'Shimla', 'Dharamshala', 'Mandi', 'Solan', 'Kullu', 'Manali',
      'Palampur', 'Hamirpur', 'Una', 'Bilaspur', 'Chamba', 'Nahan',
    ],
  },
  {
    name: 'Jammu and Kashmir',
    pinPrefixes: ['18', '19'],
    cities: [
      'Srinagar', 'Jammu', 'Anantnag', 'Baramulla', 'Udhampur',
      'Kathua', 'Sopore', 'Pulwama', 'Rajouri',
    ],
  },
  {
    name: 'Jharkhand',
    pinPrefixes: ['81', '82', '83'],
    cities: [
      'Ranchi', 'Jamshedpur', 'Dhanbad', 'Bokaro Steel City', 'Deoghar',
      'Hazaribagh', 'Giridih', 'Phusro', 'Ramgarh', 'Dumka',
    ],
  },
  {
    name: 'Karnataka',
    pinPrefixes: ['56', '57', '58', '59'],
    cities: [
      'Bengaluru', 'Mysuru', 'Hubballi-Dharwad', 'Mangaluru', 'Belagavi',
      'Kalaburagi', 'Davanagere', 'Ballari', 'Vijayapura', 'Shivamogga',
      'Tumakuru', 'Udupi', 'Hassan', 'Manipal',
    ],
  },
  {
    name: 'Kerala',
    pinPrefixes: ['67', '68', '69'],
    cities: [
      'Thiruvananthapuram', 'Kochi', 'Kozhikode', 'Thrissur', 'Kollam',
      'Alappuzha', 'Palakkad', 'Kannur', 'Kottayam', 'Malappuram', 'Kasaragod', 'Munnar',
    ],
  },
  {
    name: 'Ladakh',
    pinPrefixes: ['194'],
    cities: ['Leh', 'Kargil'],
  },
  {
    name: 'Lakshadweep',
    pinPrefixes: ['682'],
    cities: ['Kavaratti', 'Agatti', 'Minicoy'],
  },
  {
    name: 'Madhya Pradesh',
    pinPrefixes: ['45', '46', '47', '48'],
    cities: [
      'Indore', 'Bhopal', 'Jabalpur', 'Gwalior', 'Ujjain', 'Sagar',
      'Rewa', 'Satna', 'Ratlam', 'Dewas', 'Murwara (Katni)', 'Singrauli', 'Burhanpur',
    ],
  },
  {
    name: 'Maharashtra',
    pinPrefixes: ['40', '41', '42', '43', '44'],
    cities: [
      'Mumbai', 'Pune', 'Nagpur', 'Thane', 'Navi Mumbai', 'Nashik',
      'Kalyan-Dombivli', 'Vasai-Virar', 'Chhatrapati Sambhajinagar (Aurangabad)',
      'Solapur', 'Kolhapur', 'Amravati', 'Sangli', 'Jalgaon', 'Satara', 'Akola', 'Latur',
    ],
  },
  {
    name: 'Manipur',
    pinPrefixes: ['795'],
    cities: ['Imphal', 'Thoubal', 'Bishnupur', 'Churachandpur'],
  },
  {
    name: 'Meghalaya',
    pinPrefixes: ['793', '794'],
    cities: ['Shillong', 'Tura', 'Jowai', 'Nongstoin'],
  },
  {
    name: 'Mizoram',
    pinPrefixes: ['796'],
    cities: ['Aizawl', 'Lunglei', 'Champhai', 'Serchhip'],
  },
  {
    name: 'Nagaland',
    pinPrefixes: ['797', '798'],
    cities: ['Kohima', 'Dimapur', 'Mokokchung', 'Tuensang', 'Wokha'],
  },
  {
    name: 'Odisha',
    pinPrefixes: ['75', '76', '77'],
    cities: [
      'Bhubaneswar', 'Cuttack', 'Rourkela', 'Berhampur', 'Sambalpur',
      'Puri', 'Balasore', 'Bhadrak', 'Baripada', 'Jharsuguda', 'Jeypore',
    ],
  },
  {
    name: 'Puducherry',
    pinPrefixes: ['605', '609', '533', '673'],
    cities: ['Puducherry', 'Karaikal', 'Mahe', 'Yanam'],
  },
  {
    name: 'Punjab',
    pinPrefixes: ['14', '15', '16'],
    cities: [
      'Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Bathinda',
      'Mohali', 'Hoshiarpur', 'Pathankot', 'Moga', 'Firozpur', 'Sangrur', 'Phagwara',
    ],
  },
  {
    name: 'Rajasthan',
    pinPrefixes: ['30', '31', '32', '33', '34'],
    cities: [
      'Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Bikaner', 'Ajmer',
      'Bhilwara', 'Alwar', 'Sikar', 'Bhiwadi', 'Sri Ganganagar', 'Pali', 'Jaisalmer', 'Mount Abu',
    ],
  },
  {
    name: 'Sikkim',
    pinPrefixes: ['737'],
    cities: ['Gangtok', 'Namchi', 'Gyalshing', 'Mangan'],
  },
  {
    name: 'Tamil Nadu',
    pinPrefixes: ['60', '61', '62', '63', '64'],
    cities: [
      'Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem',
      'Tirunelveli', 'Tiruppur', 'Erode', 'Vellore', 'Thoothukudi',
      'Thanjavur', 'Dindigul', 'Nagercoil', 'Hosur', 'Kanchipuram', 'Ooty',
    ],
  },
  {
    name: 'Telangana',
    pinPrefixes: ['50'],
    cities: [
      'Hyderabad', 'Warangal', 'Nizamabad', 'Khammam', 'Karimnagar',
      'Ramagundam', 'Secunderabad', 'Mahbubnagar', 'Nalgonda', 'Adilabad',
    ],
  },
  {
    name: 'Tripura',
    pinPrefixes: ['799'],
    cities: ['Agartala', 'Udaipur', 'Dharmanagar', 'Kailashahar'],
  },
  {
    name: 'Uttar Pradesh',
    pinPrefixes: ['20', '21', '22', '23', '24', '25', '26', '27', '28'],
    cities: [
      'Lucknow', 'Kanpur', 'Noida', 'Greater Noida', 'Ghaziabad', 'Agra',
      'Varanasi', 'Prayagraj', 'Meerut', 'Bareilly', 'Aligarh', 'Moradabad',
      'Gorakhpur', 'Jhansi', 'Mathura', 'Ayodhya', 'Saharanpur', 'Firozabad',
    ],
  },
  {
    name: 'Uttarakhand',
    pinPrefixes: ['24', '26'],
    cities: [
      'Dehradun', 'Haridwar', 'Roorkee', 'Haldwani', 'Rishikesh',
      'Nainital', 'Rudrapur', 'Kashipur', 'Almora', 'Mussoorie',
    ],
  },
  {
    name: 'West Bengal',
    pinPrefixes: ['70', '71', '72', '73', '74'],
    cities: [
      'Kolkata', 'Howrah', 'Siliguri', 'Durgapur', 'Asansol',
      'Bardhaman', 'Malda', 'Kharagpur', 'Haldia', 'Darjeeling', 'Shantiniketan', 'Kalyani',
    ],
  },
  {
    name: 'Andaman and Nicobar Islands',
    pinPrefixes: ['744'],
    cities: ['Sri Vijaya Puram (Port Blair)', 'Car Nicobar', 'Diglipur'],
  },
];

export function findIndianState(input?: string | null): IndianStateEntry | undefined {
  const clean = String(input || '').trim().toLowerCase();
  if (!clean || clean === 'india') return undefined;
  return INDIAN_STATES.find(
    (s) => s.name.toLowerCase() === clean || s.name.toLowerCase().replace(/\s+/g, '') === clean.replace(/\s+/g, '')
  );
}

export function getCitiesForState(stateName?: string | null): string[] {
  const matched = findIndianState(stateName);
  return matched ? matched.cities : [];
}

export function isValidIndianPincodeFormat(pincode?: string | null): boolean {
  return /^[1-9][0-9]{5}$/.test(String(pincode || '').trim());
}

/**
 * Checks whether a 6-digit PIN code belongs to the given Indian state using official India Post prefixes.
 * More specific 3-digit prefixes take precedence where applicable (e.g. 403 -> Goa vs 40 -> Maharashtra).
 */
export function isPincodeValidForState(pincode: string, stateName: string): boolean {
  const pin = pincode.trim();
  if (!isValidIndianPincodeFormat(pin)) return false;

  const state = findIndianState(stateName);
  if (!state) return false;

  const pin3 = pin.slice(0, 3);
  const pin2 = pin.slice(0, 2);

  // Explicit 3-digit carve-outs belonging to UTs / NE states rather than broader 2-digit neighbor
  const specificPin3Matches = INDIAN_STATES.filter((s) => s.pinPrefixes.includes(pin3));
  if (specificPin3Matches.length > 0) {
    return specificPin3Matches.some((s) => s.name === state.name);
  }

  return state.pinPrefixes.includes(pin2);
}

export function getStatesForPinPrefix(pincode?: string | null): IndianStateEntry[] {
  const pin = String(pincode || '').trim();
  if (pin.length < 2) return [];
  const pin3 = pin.slice(0, 3);
  const pin2 = pin.slice(0, 2);

  const exact3 = INDIAN_STATES.filter((s) => s.pinPrefixes.includes(pin3));
  if (exact3.length > 0) return exact3;

  return INDIAN_STATES.filter((s) => s.pinPrefixes.includes(pin2));
}

export interface AddressValidationResult {
  valid: boolean;
  error?: string;
}

export function validateIndianAddress(params: {
  streetAddress: string;
  city: string;
  state: string;
  pincode: string;
}): AddressValidationResult {
  const street = String(params.streetAddress || '').trim();
  const city = String(params.city || '').trim();
  const state = String(params.state || '').trim();
  const pincode = String(params.pincode || '').trim();

  if (street.length < 5 || !/[a-zA-Z]{2,}/.test(street)) {
    return {
      valid: false,
      error: 'Please enter a valid House / Building / Street Address (minimum 5 characters).',
    };
  }

  const matchedState = findIndianState(state);
  if (!matchedState) {
    return {
      valid: false,
      error: 'Please select a valid Indian State / Union Territory from the dropdown.',
    };
  }

  if (city.length < 2 || !/[a-zA-Z]{2,}/.test(city)) {
    return {
      valid: false,
      error: 'Please select or enter a valid City / District.',
    };
  }

  if (!isValidIndianPincodeFormat(pincode)) {
    return {
      valid: false,
      error: 'Please enter a valid 6-digit Indian PIN Code (e.g. 400001).',
    };
  }

  if (!isPincodeValidForState(pincode, matchedState.name)) {
    const suggested = getStatesForPinPrefix(pincode).map((s) => s.name).join(' / ');
    return {
      valid: false,
      error: suggested
        ? `PIN Code ${pincode} does not match ${matchedState.name} (matches ${suggested}). Please verify your PIN or State.`
        : `PIN Code ${pincode} does not match ${matchedState.name}. Please verify your PIN Code.`,
    };
  }

  return { valid: true };
}
