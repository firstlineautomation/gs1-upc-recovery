# gs1-upc-recovery

Zero-dependency TypeScript utility for **GS1 Mod-10 UPC-A / EAN-13 / GTIN-14 barcode verification**, **Excel scientific-notation (`8.50E+11`) detection**, and **stripped leading-zero recovery**.

> **Need a no-install browser UI?** Use the free 100% client-side checker (supports pasting thousands of barcodes or uploading Shopify/Square/WooCommerce CSVs):
> **[SkuSnap Free UPC / EAN Barcode Checker](https://getskusnap.com/tools/upc-barcode-checker)**

## Why This Exists

When retail teams open wholesale supplier CSVs by double-clicking them in Microsoft Excel and clicking Save:
1. **12-digit UPCs starting with `0` lose their leading zero** (`036000291452` -> `36000291452`) — **recoverable** by prepending `0` and verifying the GS1 Mod-10 check digit.
2. **12+ digit barcodes get rounded into scientific notation** (`8.50E+11`) — **permanently corrupted** on Save, requiring the original supplier file.

This tiny module separates valid codes, recoverable stripped-zero codes, invalid check digits, and permanently corrupted `E+11` cells deterministically.

## Usage

```ts
import { inspectBarcode, isValidGs1Barcode, computeGs1CheckDigit } from './src/index.ts';

console.log(inspectBarcode('036000291452'));
// { status: 'valid', format: 'UPC-A', recovered: '036000291452', ... }

console.log(inspectBarcode('36000291452'));
// { status: 'stripped-leading-zero', format: 'UPC-A (11 digits)', recovered: '036000291452', ... }

console.log(inspectBarcode('8.50E+11'));
// { status: 'scientific-notation', format: 'Corrupted (Excel)', recovered: null, ... }
```

## Related Free Browser Tools (Zero Upload, No Signup)

- [Free UPC Code Verification & EAN / GTIN Checker](https://getskusnap.com/tools/upc-barcode-checker)
- [Free Shopify CSV Pre-Import Validator & UTF-8 Cleaner](https://getskusnap.com/tools/shopify-csv-validator)
- [Free Square Item Library CSV & GTIN Validator](https://getskusnap.com/tools/square-csv-validator)
- [Free WooCommerce Product CSV Validator](https://getskusnap.com/tools/woo-csv-validator)
- [Free Shopify Inventory Restock CSV Builder (Stocky Replacement)](https://getskusnap.com/tools/shopify-inventory-restock-builder)
- [SkuSnap — Wholesale Supplier PDF to Store CSV Converter](https://getskusnap.com/)

## License

MIT © Firstline Automation LLC
