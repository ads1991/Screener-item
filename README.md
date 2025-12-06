# 💰 Screener.in INR to USD Converter

A Chrome extension that automatically converts Indian Rupee (Crore) values to USD (Millions/Billions) on Screener.in for easier global market comparison.

## 🌐 Live Portfolio

**Project Page**: [https://adhishree.tech/projects/screener-converter](https://adhishree.tech/projects/screener-converter)

## 📸 Screenshots

### Company Overview - Market Cap Conversion
![Company Overview](screenshots/overview.png)

### Peer Comparison Table
![Peer Comparison](screenshots/peers.png)

### Quarterly Results
![Quarterly Results](screenshots/quarterly.png)

### Profit & Loss Statement
![Profit & Loss](screenshots/pnl.png)

### Balance Sheet
![Balance Sheet](screenshots/balance-sheet.png)

## ✨ Features

- **Real-time Conversion**: Converts INR values to USD as you browse
- **Smart Formatting**: Displays as $1.2B, $500M, $10K based on magnitude
- **Indian Number Format Support**: Correctly interprets Indian comma formatting (1,23,456)
- **Multiple Tables Supported**:
  - Company Overview (Market Cap, CMP)
  - Peer Comparison
  - Quarterly Results
  - Profit & Loss
  - Balance Sheet
  - Cash Flow Statement
- **Toggle On/Off**: Easy enable/disable from popup
- **Customizable Exchange Rate**: Set your preferred USD/INR rate

## 🚀 Installation

### Manual Installation
1. Download or clone this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable **Developer mode** (toggle in top right)
4. Click **Load unpacked**
5. Select this folder
6. Visit [screener.in](https://www.screener.in) and see USD values!

## 📊 Conversion Examples

| INR Value | USD Value | Context |
|-----------|-----------|---------|
| ₹1,00,000 Cr | $11.27B | Large-cap Market Cap |
| ₹10,000 Cr | $1.13B | Mid-cap Market Cap |
| ₹500 Cr | $56.35M | Quarterly Revenue |
| ₹2,500 | $28.18 | Stock Price (CMP) |

*Based on exchange rate of ₹88.74 = $1*

## 🔧 How It Works

1. **Detects Financial Tables**: Extension identifies financial data tables on Screener.in pages
2. **Parses Indian Number Format**: Correctly interprets Indian comma formatting
3. **Converts Crores to USD**: Applies current exchange rate
4. **Smart Unit Formatting**: Displays as B/M/K based on magnitude

## 🎯 Use Cases

### Global Comparison
Compare Indian stocks with US counterparts in familiar USD terms.

### Investment Research
Understand company scale in global context - "Is this a $10B company or $100M?"

### NRI Investors
View Indian market data in USD for easier comprehension and comparison with US portfolio.

## 📁 Project Structure

```
├── manifest.json      # Extension configuration (Manifest V3)
├── content.js         # Main conversion logic
├── popup.html         # Extension popup UI
├── popup.js           # Popup interactions
├── styles.css         # Styling
├── icon16.png         # Extension icons
├── icon48.png
├── icon128.png
└── README.md
```

## ⚙️ Configuration

### Change Exchange Rate
Click the extension icon and enter your preferred USD/INR rate.

### Toggle Conversion
Use the popup toggle to enable/disable conversion on the fly.

## 🔒 Privacy

- **No Data Collection**: Extension works entirely locally
- **No External Requests**: Only modifies displayed values
- **No Permissions Required**: Except for screener.in access
- **Open Source**: Inspect the code yourself

## 🐛 Troubleshooting

### Values not converting?
- Make sure you're on screener.in
- Refresh the page
- Check if extension is enabled

### Wrong conversion?
- Verify the exchange rate in popup
- Some values (like percentages) are intentionally skipped

## 📝 Technical Details

- **Manifest Version**: V3
- **Content Scripts**: Injected on screener.in
- **Storage**: Chrome Local Storage for settings
- **No Background Worker**: Lightweight, runs only when needed

## 🤝 Contributing

Feel free to:
- Report bugs
- Suggest features
- Submit pull requests
- Share with fellow investors

## 📄 License

This project is for educational and personal use only.

---

**Built with ❤️ for Indian stock market investors**

*Disclaimer: This is not financial advice. Always verify figures from official sources.*



