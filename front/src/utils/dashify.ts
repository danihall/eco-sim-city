const REGEX_UPPERCASE = /[A-Z]/g;

function dashify(string: string) {
  return string.replace(REGEX_UPPERCASE, (match) => `-${match.toLocaleLowerCase()}`);
}

export { dashify };
