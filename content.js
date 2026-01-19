document.addEventListener('contextmenu', (event) => {
  const element = event.target;
  
  // Apply visual feedback
  element.classList.add('xpath-pro-highlight');
  setTimeout(() => element.classList.remove('xpath-pro-highlight'), 1500);

  // Generate path
  const xpath = generateXPath(element);
  
  // Send to popup
  chrome.runtime.sendMessage({ type: "UPDATE_XPATH", data: xpath });
});

function generateXPath(element) {
  if (element.id !== '') return `//*[@id="${element.id}"]`;
  if (element === document.body) return '/html/body';

  let ix = 0;
  const siblings = element.parentNode.childNodes;
  for (let i = 0; i < siblings.length; i++) {
    const sibling = siblings[i];
    if (sibling === element) {
      return generateXPath(element.parentNode) + '/' + element.tagName.toLowerCase() + '[' + (ix + 1) + ']';
    }
    if (sibling.nodeType === 1 && sibling.tagName === element.tagName) {
      ix++;
    }
  }
}