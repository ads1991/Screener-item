// ============================================================================
// SCREENER.IN INR TO USD CONVERTER
// Converts Indian Rupee values to USD on Screener.in
// ============================================================================

// ============================================================================
// GLOBAL STATE
// ============================================================================

let exchangeRate = 88.74;
let isConversionEnabled = true;
const originalValues = new Map();

// ============================================================================
// CONFIGURATION - Column/Row Whitelists
// ============================================================================

// Peer Comparison: Columns to convert
const CONVERTIBLE_COLUMNS = [
  'cmp rs',
  'cap rs',
  'mar cap',
  'np qtr',
  'sales qtr',
  'stock p/e'
];

// Peer Comparison: Columns that are in Rupees (not Crores)
const RUPEE_COLUMNS = [
  'cmp rs',
  'stock p/e'
];


// Financial Tables: Row labels to skip
const SKIP_ROW_LABELS = [
  'opm %',
  'tax %',
  'eps in rs',
  'dividend payout %',
  'roe %',
  'roce %'
];

// Financial Tables: Table IDs
const FINANCIAL_TABLES = [
  { id: '#quarters', name: 'Quarterly Results' },
  { id: '#profit-loss', name: 'Profit & Loss' },
  { id: '#balance-sheet', name: 'Balance Sheet' },
  { id: '#cash-flow', name: 'Cash Flows' }
];

// ============================================================================
// CURRENCY CONVERSION
// ============================================================================

/**
 * Converts Indian Rupees to USD with smart formatting
 * @param {number} rupees - Amount in Indian Rupees
 * @returns {string} Formatted USD string with unit (B/M/K or raw)
 *
 * Examples:
 * - 1,000,000,000 INR → "$11.27M" (at rate 88.74)
 * - 100,000 INR → "$1.13K"
 * - 1,000 INR → "$11.27"
 */
function convertINRtoUSD(rupees) {
  const usd = rupees / exchangeRate;

  if (usd >= 1000000000) return `$${(usd / 1000000000).toFixed(2)}B`;
  if (usd >= 1000000) return `$${(usd / 1000000).toFixed(2)}M`;
  if (usd >= 1000) return `$${(usd / 1000).toFixed(2)}K`;
  return `$${usd.toFixed(2)}`;
}

/**
 * Converts Indian Crores to USD
 * @param {number} crores - Amount in Crores (1 Crore = 10 million INR)
 * @returns {string} Formatted USD string
 *
 * Example: 100 Cr = 1 billion INR → "$11.27M"
 */
function convertCroresToUSD(crores) {
  const rupees = crores * 10000000; // 1 Crore = 10 million INR
  return convertINRtoUSD(rupees);
}

// ============================================================================
// TEXT PARSING UTILITIES
// ============================================================================

/**
 * Parses Indian number format by removing commas
 * @param {string} text - Number with Indian comma formatting (e.g., "1,23,456")
 * @returns {number} Parsed float value
 *
 * Example: "1,23,456.78" → 123456.78
 */
function parseIndianNumber(text) {
  let cleaned = '';
  for (let i = 0; i < text.length; i++) {
    if (text[i] !== ',') cleaned += text[i];
  }
  return parseFloat(cleaned);
}

/**
 * Cleans header text for comparison (no regex)
 * @param {string} headerText - Raw header text from table
 * @returns {string} Lowercase text with only letters, numbers, and single spaces
 *
 * Example: "CMP Rs." → "cmp rs"
 * Example: "CMP\n    Rs." → "cmp rs"
 */
function cleanHeaderText(headerText) {
  let cleaned = '';
  const lower = headerText.toLowerCase();

  for (let i = 0; i < lower.length; i++) {
    const char = lower[i];
    if ((char >= 'a' && char <= 'z') || (char >= '0' && char <= '9')) {
      cleaned += char;
    } else if (char === ' ' || char === '\n' || char === '\r' || char === '\t') {
      // Replace any whitespace with single space
      if (cleaned.length > 0 && cleaned[cleaned.length - 1] !== ' ') {
        cleaned += ' ';
      }
    }
  }

  return cleaned.trim();
}

// ============================================================================
// TABLE CONVERSION - PEER COMPARISON (Column-based)
// ============================================================================

/**
 * Converts the Peer Comparison table (#peers) using column-based detection
 * @param {HTMLElement} table - The peer comparison table element
 *
 * Strategy:
 * 1. Read headers from first row to identify convertible columns
 * 2. Determine if each column is Rupees or Crores
 * 3. Convert all data rows for identified columns
 *
 * Example:
 * - "CMP Rs." column → Convert as Rupees
 * - "Mar Cap Rs.Cr." column → Convert as Crores
 * - "P/E" column → Skip (in SKIP_COLUMNS)
 */
function convertPeerComparisonTable(table) {
  const tbody = table.querySelector('tbody');
  if (!tbody) return;

  const rows = tbody.querySelectorAll('tr');
  if (rows.length === 0) return;

  // First row contains headers
  const headerRow = rows[0];
  const headers = headerRow.querySelectorAll('th');

  // Build column index map with currency type
  const convertibleColumns = [];
  for (let colIdx = 0; colIdx < headers.length; colIdx++) {
    const headerText = headers[colIdx].textContent.trim();
    const cleaned = cleanHeaderText(headerText);

    console.log(`[Screener] Checking column ${colIdx}: "${headerText}" → cleaned: "${cleaned}"`);

    // Check if column is in convertible list
    let shouldConvert = false;
    for (let i = 0; i < CONVERTIBLE_COLUMNS.length; i++) {
      if (cleaned.includes(CONVERTIBLE_COLUMNS[i])) {
        shouldConvert = true;
        console.log(`[Screener] ✓ Matched convertible column: "${CONVERTIBLE_COLUMNS[i]}"`);
        break;
      }
    }

    if (shouldConvert) {
      // Check if column is in Rupees (not Crores)
      let isRupees = false;
      for (let i = 0; i < RUPEE_COLUMNS.length; i++) {
        if (cleaned.includes(RUPEE_COLUMNS[i])) {
          isRupees = true;
          console.log(`[Screener] ✓ Detected as Rupees column: "${RUPEE_COLUMNS[i]}"`);
          break;
        }
      }

      convertibleColumns.push({ index: colIdx, isRupees: isRupees });
      console.log(`[Screener] Will convert column ${colIdx}: ${headerText} (${isRupees ? 'Rupees' : 'Crores'})`);
    } else {
      console.log(`[Screener] ✗ Skipping column ${colIdx}: "${headerText}"`);
    }
  }

  // Process data rows (skip first row which is headers)
  for (let rowIdx = 1; rowIdx < rows.length; rowIdx++) {
    const cells = rows[rowIdx].querySelectorAll('td');

    for (let i = 0; i < convertibleColumns.length; i++) {
      const colInfo = convertibleColumns[i];
      if (colInfo.index < cells.length) {
        // Pass false for Rupees, true for Crores
        convertTableCell(cells[colInfo.index], !colInfo.isRupees);
      }
    }
  }
}

// ============================================================================
// TABLE CONVERSION - FINANCIAL TABLES (Row-based)
// ============================================================================

/**
 * Converts financial statement tables using row-based detection
 * @param {HTMLElement} table - The financial table element
 * @param {string} tableName - Name for logging (e.g., "Profit & Loss")
 *
 * Strategy:
 * 1. Check each row's label (first cell)
 * 2. Skip rows with percentages or in SKIP_ROW_LABELS
 * 3. Convert all data cells (except first) in valid rows
 *
 * Tables handled:
 * - Quarterly Results (#quarters)
 * - Profit & Loss (#profit-loss)
 * - Balance Sheet (#balance-sheet)
 * - Cash Flows (#cash-flow)
 */
function convertFinancialTable(table, tableName) {
  const tbody = table.querySelector('tbody');
  if (!tbody) return;

  const rows = tbody.querySelectorAll('tr');

  for (let rowIdx = 0; rowIdx < rows.length; rowIdx++) {
    const cells = rows[rowIdx].querySelectorAll('td');
    if (cells.length === 0) continue;

    // First cell contains the row label
    const rowLabel = cells[0].textContent.trim();
    const lower = rowLabel.toLowerCase().trim();

    // Remove special characters like +, -, * from row labels
    let cleaned = '';
    for (let i = 0; i < lower.length; i++) {
      const char = lower[i];
      if (char !== '+' && char !== '-' && char !== '*') {
        cleaned += char;
      } else {
        cleaned += ' ';
      }
    }
    cleaned = cleaned.trim();

    // Check if row should be skipped (percentages or in skip list)
    let shouldSkip = false;
    if (lower.endsWith('%') || lower.includes('%')) {
      shouldSkip = true;
    } else {
      for (let i = 0; i < SKIP_ROW_LABELS.length; i++) {
        if (cleaned.includes(SKIP_ROW_LABELS[i])) {
          shouldSkip = true;
          break;
        }
      }
    }

    if (shouldSkip) {
      console.log(`[Screener] Skipping row: ${rowLabel}`);
      continue;
    }

    // Convert all cells except first (label column)
    for (let cellIdx = 1; cellIdx < cells.length; cellIdx++) {
      convertTableCell(cells[cellIdx], true); // All values are in Crores
    }
  }
}

// ============================================================================
// CELL CONVERSION
// ============================================================================

/**
 * Converts a single table cell from INR to USD
 * @param {HTMLElement} cell - The table cell to convert
 * @param {boolean} isCrores - True if value is in Crores, false if Rupees
 *
 * Process:
 * 1. Validates cell contains a pure number
 * 2. Handles negative values (-, or parentheses)
 * 3. Converts to USD with appropriate unit
 * 4. Updates cell HTML to show both INR and USD
 */
function convertTableCell(cell, isCrores) {
  if (cell.querySelector('.usd-converted')) return;

  const text = cell.textContent.trim();

  // Skip empty/dash cells
  if (text === '' || text === '-') return;

  // Skip already converted
  if (text.includes('$')) return;

  // Validate pure number (with negative support)
  let isPureNumber = true;
  let hasDigit = false;
  let isNegative = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char >= '0' && char <= '9') {
      hasDigit = true;
    } else if (char === '-' || char === '(' || char === ')') {
      isNegative = true;
    } else if (char !== ',' && char !== '.' && char !== ' ') {
      isPureNumber = false;
      break;
    }
  }

  if (!isPureNumber || !hasDigit) return;

  const number = parseIndianNumber(text);
  if (number === 0) return;

  const absNumber = number < 0 ? -number : number;
  let usdValue = isCrores ? convertCroresToUSD(absNumber) : convertINRtoUSD(absNumber);

  if (isNegative || number < 0) {
    usdValue = '-' + usdValue;
  }

  // Store original for restoration
  if (!originalValues.has(cell)) {
    originalValues.set(cell, cell.innerHTML);
  }

  // Update cell with both INR and USD
  cell.innerHTML = `<div>${text}</div><div class="usd-converted" style="color: #4CAF50; font-size: 0.85em; font-weight: 600;">${usdValue}</div>`;
}

// ============================================================================
// INLINE VALUE CONVERSION (Market Cap, etc.)
// ============================================================================

/**
 * Converts inline currency values in span.value elements
 * @description Handles values displayed in the page header/summary
 *
 * Examples:
 * - Market Cap: "₹ 20,10,316 Cr." → "₹ 20,10,316 Cr. ($226.43B)"
 * - Stock Price: "₹ 1,484" → "₹ 1,484 ($16.72)"
 *
 * Process:
 * 1. Finds all span.value elements
 * 2. Checks if contains ₹ symbol
 * 3. Determines if Crores or Rupees
 * 4. Appends USD value in green
 */
function convertInlineValues() {
  const valueSpans = document.querySelectorAll('span.value, span[class*="value"]');

  valueSpans.forEach(span => {
    if (span.querySelector('.usd-converted')) return;

    const fullText = span.textContent.trim();

    // Only convert if it's a currency value (contains ₹)
    if (fullText.includes('₹')) {
      const hasCrore = fullText.toLowerCase().includes('cr');
      const numberSpan = span.querySelector('span.number');

      // Only process if span.number exists (standard Screener.in format)
      if (numberSpan) {
        const numValue = parseIndianNumber(numberSpan.textContent);
        const usdValue = hasCrore ? convertCroresToUSD(numValue) : convertINRtoUSD(numValue);

        if (!originalValues.has(span)) {
          originalValues.set(span, span.innerHTML);
        }

        span.innerHTML = span.innerHTML + ` <span class="usd-converted" style="color: #4CAF50; font-weight: 600;">(${usdValue})</span>`;
      }
    }
  });
}

// ============================================================================
// MAIN CONVERSION ORCHESTRATION
// ============================================================================

/**
 * Converts all tables on the page
 * @description Orchestrates conversion of both Peer Comparison and Financial tables
 */
function convertTables() {
  // Peer Comparison table (column-based)
  const peersTable = document.querySelector('#peers');
  console.log('[Screener] Looking for Peer Comparison table #peers:', peersTable);

  if (peersTable) {
    console.log('[Screener] Found Peer Comparison table, converting...');
    convertPeerComparisonTable(peersTable);
  } else {
    console.log('[Screener] ⚠️ Peer Comparison table #peers not found!');
  }

  // Financial statement tables (row-based)
  for (let i = 0; i < FINANCIAL_TABLES.length; i++) {
    const table = document.querySelector(FINANCIAL_TABLES[i].id);
    if (table) {
      console.log(`[Screener] Converting ${FINANCIAL_TABLES[i].name}`);
      convertFinancialTable(table, FINANCIAL_TABLES[i].name);
    }
  }
}

/**
 * Main conversion function - converts entire page
 * @description Entry point for all conversions
 *
 * Conversion order:
 * 1. Inline values (header/summary)
 * 2. Tables (peer comparison + financial)
 */
function convertValues() {
  console.log('[Screener] Starting conversion...');

  convertInlineValues();
  convertTables();

  console.log('[Screener] Conversion complete');
}

/**
 * Restores all values to original INR (removes USD)
 * @description Used when user toggles off conversion
 */
function restoreOriginalValues() {
  originalValues.forEach((originalHTML, node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      node.textContent = originalHTML;
    } else {
      node.innerHTML = originalHTML;
    }
  });
  originalValues.clear();
}

// ============================================================================
// CHROME EXTENSION INTEGRATION
// ============================================================================

/**
 * Initialize extension - Load settings and convert page
 */
chrome.storage.sync.get(['exchangeRate', 'isEnabled'], function(result) {
  if (result.exchangeRate) exchangeRate = parseFloat(result.exchangeRate);
  if (result.isEnabled !== undefined) isConversionEnabled = result.isEnabled;

  if (isConversionEnabled) convertValues();
});

/**
 * Listen for messages from popup
 * @description Handles toggle and rate update actions
 *
 * Messages:
 * - toggleConversion: Enable/disable conversion
 * - updateRate: Change exchange rate
 */
chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
  if (request.action === 'toggleConversion') {
    isConversionEnabled = request.isEnabled;
    if (isConversionEnabled) {
      convertValues();
    } else {
      restoreOriginalValues();
    }
    sendResponse({ status: 'success' });
  } else if (request.action === 'updateRate') {
    exchangeRate = parseFloat(request.rate);
    if (isConversionEnabled) {
      restoreOriginalValues();
      convertValues();
    }
    sendResponse({ status: 'success' });
  }
  return true;
});

/**
 * Observe DOM changes for dynamic content
 * @description Re-converts page when content updates (e.g., AJAX loads)
 *
 * Uses 500ms debounce to prevent infinite loops
 */
let observerTimeout;
const observer = new MutationObserver(function(mutations) {
  if (isConversionEnabled) {
    clearTimeout(observerTimeout);
    observerTimeout = setTimeout(() => {
      // Temporarily disconnect to prevent infinite loops
      observer.disconnect();
      convertValues();
      // Reconnect after conversion
      observer.observe(document.body, {
        childList: true,
        subtree: true
      });
    }, 500);
  }
});

// Start observing
observer.observe(document.body, {
  childList: true,
  subtree: true
});
