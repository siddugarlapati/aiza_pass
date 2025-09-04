// AIZA Pass - Decoded Content Script
// This script handles login verification, UI manipulation, and browser integration

// Check if Chrome extension API is available
if (typeof chrome === 'undefined') {
    // Extension not available
}

// Check login status and inject scripts if user is logged in
chrome.storage.local.get(['loggedIn'], function(result) {
    if (result.loggedIn === true) {
        // Create and inject first script
        const script1 = document.createElement('script');
        script1.src = chrome.runtime.getURL('data/inject/xPIU7lVB5aBMCrz.js');
        script1.onload = function() {
            this.remove();
        };
        (document.head || document.documentElement).appendChild(script1);
    }
});

// Check login status and inject second script if user is logged in
chrome.storage.local.get(['loggedIn'], function(result) {
    if (result.loggedIn === true) {
        // Create and inject second script
        const script2 = document.createElement('script');
        script2.src = chrome.runtime.getURL('data/inject/QXUjFOs2zO59cpm.js');
        (document.head || document.documentElement).appendChild(script2);
    }
});

/**
 * Check login status and proceed with action if user is authenticated
 * @param {Event} event - The event object
 */
function checkLoginStatusAndProceed(event) {
    const message = {
        action: 'checkLoginStatus'
    };
    
    chrome.runtime.sendMessage(message, function(response) {
        if (!response.loggedIn) {
            // User not logged in - show login prompt
            const loginMessage = {
                action: 'showLoginPrompt'
            };
            chrome.runtime.sendMessage(loginMessage);
            event.preventDefault();
            event.stopPropagation();
        } else {
            console.log('✅ User is logged in. Proceeding...');
        }
    });
}

// Neo Browser download link (Google Drive folder)
const neoBrowserDownloadLink = 'https://drive.google.com/drive/u/1/folders/1Zz2icoyB0eaI2JBJKgP3C8zgAstK2rCs';

/**
 * Replace "Download Neo Browser" text with custom link
 */
function replaceDownloadTextLink() {
    const downloadDiv = Array.from(document.querySelectorAll('div'))
        .find(div => div.textContent.trim() === 'Download Neo Browser');
    
    if (downloadDiv && !downloadDiv.dataset.replaced) {
        // Create new link element
        const newLink = document.createElement('a');
        newLink.textContent = 'Download NeoPass\'s NeoBrowser';
        newLink.href = neoBrowserDownloadLink;
        newLink.target = '_blank';
        
        // Apply styling
        newLink.style.cssText = `
            color: #0070f3;
            font-weight: 500;
            font-size: 15px;
            text-decoration: underline;
            cursor: pointer;
            white-space: nowrap;
            background: linear-gradient(45deg, #3b82f6, #8b5cf6, #ec4899);
            -webkit-background-clip: text;
            background-clip: text;
            -webkit-text-fill-color: transparent;
        `;
        
        // Replace the original element
        downloadDiv.replaceWith(newLink);
        downloadDiv.dataset.replaced = 'true';
    }
}

/**
 * Replace "Take test only in Neo Browser" button with custom link
 */
function replaceTakeTestButton() {
    const testButtons = document.querySelectorAll('#testButtonsID button');
    
    testButtons.forEach(button => {
        const isTargetButton = button.textContent.trim() === 'Take test only in Neo Browser' && 
                              button.classList.contains('disabled');
        
        if (isTargetButton && !button.closest('#testButtonsID')?.dataset.replaced) {
            // Create new download link
            const newLink = document.createElement('a');
            newLink.textContent = 'Take test only in NeoPass\'s NeoBrowser';
            newLink.href = neoBrowserDownloadLink;
            newLink.target = '_blank';
            
            // Apply base styling
            newLink.style.cssText = `
                position: relative;
                display: inline-block;
                padding: 10px 20px;
                font-size: 15px;
                font-weight: 500;
                color: white;
                background-color: black;
                border-radius: 8px;
                text-align: center;
                text-decoration: none;
                cursor: pointer;
                z-index: 1;
                border: 1px solid transparent;
                transition: all 0.3s ease;
            `;
            
            // Add CSS for glow effects
            const style = document.createElement('style');
            style.textContent = `
                .neo-download-btn {
                    position: relative;
                    z-index: 1;
                }
                .neo-download-btn:before {
                    content: '';
                    position: absolute;
                    top: -2px;
                    right: -2px;
                    bottom: -2px;
                    left: -2px;
                    background: linear-gradient(45deg, #3b82f6, #8b5cf6, #ec4899);
                    border-radius: 9px;
                    z-index: -1;
                    transition: opacity 0.3s ease;
                    opacity: 0.5;
                }
                .neo-download-btn:after {
                    content: '';
                    position: absolute;
                    inset: 1px;
                    background: black;
                    border-radius: 7px;
                    z-index: -1;
                }
                .neo-download-btn:hover:before {
                    opacity: 1;
                    filter: blur(2px);
                }
                .neo-download-btn:hover {
                    transform: scale(1.02);
                }
            `;
            
            document.head.appendChild(style);
            newLink.classList.add('neo-download-btn');
            
            // Replace the button container
            const container = button.parentElement?.parentElement;
            if (container) {
                container.innerHTML = '';
                container.appendChild(newLink);
                container.dataset.replaced = 'true';
            }
        }
    });
}

/**
 * Observe for dynamically added test buttons and modify them
 */
function observeTestButtons() {
    // Only run on mycourses pages
    if (!window.location.href.includes('mycourses')) return;
    
    const observer = new MutationObserver(mutations => {
        mutations.forEach(mutation => {
            mutation.addedNodes.forEach(node => {
                if (node.nodeType === 1) { // Element node
                    const buttons = node.querySelectorAll('button');
                    buttons.forEach(button => {
                        // Check for Resume Test or Start Test buttons
                        if ((button.innerText.includes('Resume Test') || 
                             button.innerText.includes('Start Test'))) {
                            button.addEventListener('click', checkLoginStatusAndProceed, true);
                        }
                    });
                }
            });
        });
        
        // Also check for download links and test buttons
        replaceDownloadTextLink();
        replaceTakeTestButton();
    });
    
    // Start observing
    const config = {
        childList: true,
        subtree: true
    };
    observer.observe(document.body, config);
}

// Initialize observers and replacements
observeTestButtons();
replaceDownloadTextLink();
replaceTakeTestButton();

/**
 * Handle messages from web pages to extension
 */
window.addEventListener('message', function(event) {
    if (event.data.target === 'extension') {
        chrome.runtime.sendMessage(event.data.message, response => {
            const responseData = {
                source: 'extension',
                response: response
            };
            window.postMessage(responseData, '*');
        });
    }
});

/**
 * Handle messages from extension to web pages (Firefox compatibility)
 */
window.addEventListener('message', function(event) {
    if (event.source === window && event.data.target === 'extension') {
        browser.runtime.sendMessage(event.data.message, response => {
            const responseData = {
                source: 'extension',
                response: response
            };
            window.postMessage(responseData, '*');
        });
    }
});

// Clean up on page unload
window.addEventListener('beforeunload', removeInjectedElement);

/**
 * Send message to website with current key
 * @param {Object} messageData - Data to send
 */
function sendMessageToWebsite(messageData) {
    removeInjectedElement();
    
    // Create temporary element for communication
    const tempElement = document.createElement('span');
    tempElement.id = 'x-template-base-' + messageData.currentKey;
    document.body.appendChild(tempElement);
    
    console.log('message', messageData);
    window.postMessage(0, messageData.url);
}

/**
 * Remove injected communication elements
 */
function removeInjectedElement() {
    const injectedElement = document.querySelector('[id^="x-template-base-"]');
    if (injectedElement) {
        injectedElement.remove();
    }
}
