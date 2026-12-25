// Everything a non-developer may want to change lives here.
export default {
  name: 'Xchange',

  // Percent taken from each swap. The fee section (words, sliver and calculator) follows this number.
  feePercent: 0.1,

  // Where the sign-up form sends the email address, as JSON { "email": "..." }.
  // Leave it empty and the form tells people sign-ups are not open yet and sends nothing.
  signupEndpoint: '',

  // Footer links. An item with an empty href is not shown.
  links: [
    { label: 'Instagram', href: '' },
    { label: 'X', href: '' },
    { label: 'Help', href: '' },
    { label: 'Terms', href: '' },
    { label: 'Privacy', href: '' },
  ],
};
