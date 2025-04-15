export const scrollToBottom = (elementName: string) => {
  if (document.getElementById(elementName)) {
    const objDiv = document.getElementById(elementName)
      ? document.getElementById(elementName)
      : null;
    if (objDiv !== null) {
      objDiv.scrollTop = objDiv.scrollHeight;
    }
  }
};
