const { parentPort } = require('worker_threads');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');


// listen for messages from pool
parentPort.on('message', (workerData) => {
  const {
    orderId, receiptCode, customerName,
    customerEmail, customerAddress,
    productName, productPrice,
    deliveryCharge, discount,
    totalPrice, createdAt
  } = workerData;


  try {
    const pdfDir = path.join(__dirname, '../public/receipts');
    if (!fs.existsSync(pdfDir)) {
      fs.mkdirSync(pdfDir, { recursive: true });
    }

    const filePath = path.join(pdfDir, `receipt-${orderId}.pdf`);
    const doc = new PDFDocument({ margin: 50 });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    doc.fontSize(24).font('Helvetica-Bold').text('MiniBazzar', { align: 'center' });
    doc.fontSize(12).font('Helvetica').fillColor('#888').text('Your trusted shopping partner', { align: 'center' });
    doc.moveDown();
    doc.moveTo(50, doc.y).lineTo(550, doc.y).strokeColor('#e8c4c0').lineWidth(2).stroke();
    doc.moveDown();

    doc.fontSize(14).font('Helvetica-Bold').fillColor('#1a1a1a').text('Receipt Details');
    doc.moveDown(0.5);
    doc.fontSize(11).font('Helvetica').fillColor('#333');
    doc.text(`Receipt Code : ${receiptCode}`);
    doc.text(`Order ID     : #${orderId}`);
    doc.text(`Date         : ${createdAt}`);
    doc.moveDown();

    doc.fontSize(14).font('Helvetica-Bold').fillColor('#1a1a1a').text('Customer Details');
    doc.moveDown(0.5);
    doc.fontSize(11).font('Helvetica').fillColor('#333');
    doc.text(`Name    : ${customerName}`);
    doc.text(`Email   : ${customerEmail}`);
    doc.text(`Address : ${customerAddress}`);
    doc.moveDown();

    doc.fontSize(14).font('Helvetica-Bold').fillColor('#1a1a1a').text('Price Breakdown');
    doc.moveDown(0.5);
    doc.fontSize(11).font('Helvetica').fillColor('#333');
    doc.text(`Product          : ${productName}`);
    doc.text(`Product Price    : INR ${productPrice}`);
    doc.text(`Delivery Charges : INR ${deliveryCharge}`);
    doc.text(`Discount         : - INR ${discount}`);
    doc.moveDown(0.5);
    doc.moveTo(50, doc.y).lineTo(550, doc.y).strokeColor('#c0392b').lineWidth(1).stroke();
    doc.moveDown(0.5);
    doc.fontSize(13).font('Helvetica-Bold').fillColor('#c0392b').text(`Total Paid : INR ${totalPrice}`);
    doc.moveDown();
    doc.fontSize(10).font('Helvetica').fillColor('#888').text('Thank you for shopping with MiniBazzar!', { align: 'center' });

    doc.end();

    stream.on('finish', () => {
      parentPort.postMessage({
        success: true,
        filePath: `/receipts/receipt-${orderId}.pdf`
      });
    });

  } catch (err) {
    parentPort.postMessage({ success: false, error: err.message });
  }
});