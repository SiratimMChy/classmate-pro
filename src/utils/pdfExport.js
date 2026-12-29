import { jsPDF } from "jspdf";

async function loadLogo(src = "/images/leadingLogo.png") {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth || 200;
      c.height = img.naturalHeight || 200;
      c.getContext("2d")?.drawImage(img, 0, 0);
      resolve({ url: c.toDataURL("image/png"), w: c.width, h: c.height });
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawCheck(doc, x, y, checked, label) {
  doc.setDrawColor(0).setLineWidth(0.9).rect(x, y - 8, 9, 9);
  if (checked) {
    doc.setLineWidth(1.3).line(x + 1.8, y - 3.5, x + 3.8, y - 1.2).line(x + 3.8, y - 1.2, x + 7.5, y - 6.5);
  }
  doc.setFont("times", "normal").setFontSize(10).text(label, x + 13, y);
}

function drawRow(doc, x, y, widths, cells) {
  const lh = 13, px = 6, py = 6;
  const wrapped = cells.map((c, i) =>
    c.custom ? [] : doc.setFont("times", c.bold ? "bold" : "normal").setFontSize(10).splitTextToSize(String(c.text || ""), Math.max(20, widths[i] - px * 2))
  );
  const rowH = Math.max(24, Math.max(1, ...wrapped.map((l) => l.length)) * lh + py * 2);

  let cx = x;
  cells.forEach((c, i) => {
    const w = widths[i];
    if (c.shaded) doc.setFillColor(248, 250, 252).rect(cx, y, w, rowH, "FD");
    else doc.rect(cx, y, w, rowH, "S");
    if (c.custom) c.custom(cx + px, y + rowH / 2 + 3.5);
    else {
      doc.setFont("times", c.bold ? "bold" : "normal").setFontSize(10).setTextColor(0);
      wrapped[i].forEach((line, li) => doc.text(line, cx + px, y + py + 9 + li * lh));
    }
    cx += w;
  });
  return y + rowH;
}

function drawCentered(doc, text, x, y, maxW, lineH, font = ["times", "bold", 13.5]) {
  const lines = doc.setFont(font[0], font[1]).setFontSize(font[2]).splitTextToSize(String(text || "-"), maxW);
  doc.text(lines, x, y, { align: "center" });
  return y + lines.length * lineH;
}

/** Pure Vector A4 PDF for Leading University Makeup Examination Form + Admit Card. */
export async function exportMakeupExamVectorPdf(form, formattedExamDate) {
  const doc = new jsPDF({ unit: "pt", format: "a4", orientation: "portrait" });
  const pageW = doc.internal.pageSize.getWidth();
  const m = 38, cw = pageW - m * 2, widths = [96, cw / 2 - 96, 98, cw / 2 - 98];
  const logo = await loadLogo();
  let y = 38;

  if (logo) doc.addImage(logo.url, "PNG", m + 4, y - 2, (logo.w / logo.h) * 52, 52);
  doc.setTextColor(0).setFont("times", "bold").setFontSize(17).text("LEADING UNIVERSITY", pageW / 2, y + 12, { align: "center" });
  doc.setFont("times", "normal").setFontSize(10.5).text("Ragibnagar, Sylhet", pageW / 2, y + 26, { align: "center" });
  doc.setFont("times", "bold").text("Office of the Controller of Examinations", pageW / 2, y + 40, { align: "center" });
  doc.setFontSize(12).text("Application for Makeup Examinations", pageW / 2, y + 55, { align: "center" });

  y += 66;
  doc.setLineWidth(1.5).line(m, y, pageW - m, y);
  y += 14;
  doc.setLineWidth(0.75).setDrawColor(0);

  const appRows = [
    [["Student ID:", form.studentId], ["Student Name:", form.studentName]],
    [["Semester-Year:", form.semester], ["Department:", form.department]],
    [["Course Code:", form.courseCode], ["Course Title:", form.courseTitle]],
    [["Date of Exam:", formattedExamDate], ["Course Teacher:", form.courseTeacher]],
  ];
  appRows.forEach(([[l1, v1], [l2, v2]]) => {
    y = drawRow(doc, m, y, widths, [{ text: l1, bold: true, shaded: true }, { text: v1 }, { text: l2, bold: true, shaded: true }, { text: v2 }]);
  });
  y = drawRow(doc, m, y, widths, [
    { text: "Contact No.:", bold: true, shaded: true },
    { text: form.contact },
    { text: "Examination:", bold: true, shaded: true },
    { custom: (cx, cy) => { drawCheck(doc, cx, cy, form.midterm, "Mid Term"); drawCheck(doc, cx + 68, cy, form.final, "Final"); } },
  ]);

  y += 24;
  doc.setFont("times", "normal").setFontSize(10);
  const sigs = [
    "1. Signature of Student with Date", "2. Clearance of Office of the Controller of Exams",
    "3. Signature of Course Teacher", "4. Signature of Head of the Department",
    "5. Clearance of Finance and Accounts",
  ];
  for (let i = 0; i < sigs.length; i += 2) {
    doc.text(sigs[i], m, y);
    if (sigs[i + 1]) doc.text(sigs[i + 1], m + cw / 2 + 8, y);
    y += 20;
  }

  y += 4;
  doc.setFont("times", "bold").text("Fees of Makeup Examination:", m, y);
  doc.setFont("times", "normal").text("i) Mid Term Exam: 1000.00 Tk      ii) Final Exam: 1500.00 Tk", m, y + 14);
  const note = doc.splitTextToSize("Note: Student will not be allowed to sit for both Mid Term and Semester Final Make-up Examination for the same course.", cw);
  doc.text(note, m, y + 28);
  y += 28 + note.length * 13 + 12;

  doc.setLineDashPattern([4, 3], 0).setLineWidth(0.9).line(m, y, pageW - m, y);
  doc.setLineDashPattern([], 0);
  y += 20;

  doc.setFont("times", "bold").setFontSize(12).text("ADMIT CARD FOR MAKE-UP EXAMINATION", pageW / 2, y, { align: "center" });
  y += 14;
  doc.setLineWidth(0.75);
  [
    [["Student ID:", form.studentId], ["Date of Exam:", formattedExamDate]],
    [["Student Name:", form.studentName], ["Course Teacher:", form.courseTeacher]],
    [["Course Code:", form.courseCode], ["Course Title:", form.courseTitle]],
  ].forEach(([[l1, v1], [l2, v2]]) => {
    y = drawRow(doc, m, y, widths, [{ text: l1, bold: true, shaded: true }, { text: v1 }, { text: l2, bold: true, shaded: true }, { text: v2 }]);
  });

  y += 20;
  doc.setFont("times", "normal").setFontSize(10.5).text(`Semester-Year: ${form.semester || "____________________"}`, m, y);
  doc.text("Examination:", m, y + 20);
  drawCheck(doc, m + 68, y + 20, form.midterm, "Mid Term");
  drawCheck(doc, m + 146, y + 20, form.final, "Semester Final");
  doc.setFont("times", "bold").text("Signature of Controller of Examinations", pageW - m, y + 62, { align: "right" });
  doc.save("LeadingUniversity_MakeupExamForm.pdf");
}

/** Pure Vector A4 PDF for Assignment Front Pages (Individual & Group). */
export async function exportFrontPageVectorPdf({ type, data, formattedDate }) {
  const doc = new jsPDF({ unit: "pt", format: "a4", orientation: "portrait" });
  const pageW = doc.internal.pageSize.getWidth(), pageH = doc.internal.pageSize.getHeight();
  const frameM = 34, innerM = 58, innerW = pageW - innerM * 2;
  const logo = await loadLogo();

  doc.setDrawColor(24, 24, 27).setLineWidth(1.6).rect(frameM, frameM, pageW - frameM * 2, pageH - frameM * 2);
  let y = 72;
  if (logo) {
    const h = 92;
    doc.addImage(logo.url, "PNG", (pageW - (logo.w / logo.h) * h) / 2, y, (logo.w / logo.h) * h, h);
    y += h + 22;
  } else y += 40;

  doc.setTextColor(24, 24, 27);
  y = drawCentered(doc, (data.dept || "Department").toUpperCase(), pageW / 2, y, innerW, 24, ["times", "bold", 20]) + 6;
  doc.setLineWidth(1.4).line(pageW / 2 - 42, y, pageW / 2 + 42, y);
  y += 28;
  y = drawCentered(doc, `Course Code: ${data.code || "-"}`, pageW / 2, y, innerW, 18) + 4;
  y = drawCentered(doc, `Course Title: ${data.title || "-"}`, pageW / 2, y, innerW, 18) + 26;

  doc.setFont("helvetica", "bold").setFontSize(9.5).setTextColor(100, 116, 139).text("ASSIGNMENT TOPIC", pageW / 2, y, { align: "center" });
  doc.setTextColor(24, 24, 27);
  y = drawCentered(doc, data.topic || "-", pageW / 2, y + 18, innerW, 20, ["times", "bold", 16]);

  const colY = Math.max(y + 24, 470), leftX = innerM, rightX = pageW / 2 + 12, colW = pageW / 2 - innerM - 16;
  doc.setDrawColor(203, 213, 225).setLineWidth(0.8).line(innerM, colY - 18, pageW - innerM, colY - 18);

  doc.setFont("times", "bold").setFontSize(13.5).text("Submitted To:", leftX, colY);
  doc.setDrawColor(24, 24, 27).setLineWidth(1.2).line(leftX, colY + 4, leftX + 82, colY + 4);
  let ly = colY + 24;
  [`Instructor: ${data.teacher || "-"}`, `Designation: ${data.designation || "-"}`, `Department: ${data.faculty || "-"}`].forEach((t) => {
    const lines = doc.setFont("times", "normal").setFontSize(11.5).splitTextToSize(t, colW);
    doc.text(lines, leftX, ly);
    ly += lines.length * 16 + 2;
  });

  const byTitle = type === "group" ? "Submitted By (Group):" : "Submitted By:";
  doc.setFont("times", "bold").setFontSize(13.5).text(byTitle, rightX, colY);
  doc.line(rightX, colY + 4, rightX + (type === "group" ? 132 : 84), colY + 4);
  let ry = colY + 24;
  if (type === "individual") {
    [`Name: ${data.name || "-"}`, `ID: ${data.id || "-"}`, `Department: ${data.deptStudent || "-"}`, `Batch: ${data.batch || "-"} | Section: ${data.section || "-"}`].forEach((t) => {
      const lines = doc.setFont("times", "normal").setFontSize(11.5).splitTextToSize(t, colW);
      doc.text(lines, rightX, ry);
      ry += lines.length * 16 + 2;
    });
  } else {
    (data.members || []).forEach((m) => {
      doc.setFont("times", "bold").setFontSize(10.5).text(m.name || "-", rightX, ry);
      doc.setFont("times", "normal").text(`ID: ${m.id || "-"} (${m.dept || "-"})`, rightX, ry + 13);
      ry += 30;
    });
    doc.setFontSize(11).text(`Batch: ${data.batch || "-"} | Section: ${data.section || "-"}`, rightX, ry + 2);
  }

  const fy = pageH - frameM - 34;
  doc.setDrawColor(203, 213, 225).setLineWidth(0.8).line(innerM, fy - 22, pageW - innerM, fy - 22);
  doc.setFont("times", "bold").setFontSize(12).text(`Submission Date: ${formattedDate || "-"}`, pageW / 2, fy, { align: "center" });
  doc.save(type === "group" ? "Group_Assignment_Front_Page.pdf" : `${data.name || "Student"}_Front_Page.pdf`);
}
