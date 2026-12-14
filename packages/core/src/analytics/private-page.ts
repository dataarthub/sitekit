export function privatePage(url: URL): boolean {
  if (/%|@|\d{10,}/.test(url.pathname) || /\/(?:booking|reserve|reservations?|contactinfo|guests?|check-out|checkout|account|check-in|checkin|digital-key|mobile-key|passport|invoice|payments?|profile|auth|login)(?:\/|$)/i.test(url.pathname)) return true;
  return [...url.searchParams.keys()].some(key => /^(estimate(id)?|reservation(id|number)?|booking(id|number)?|guest.*|email(address)?|phone(number)?|.*token|passport.*|lastname|firstname)$/i.test(key.replace(/[-_.]/g,'')));
}
