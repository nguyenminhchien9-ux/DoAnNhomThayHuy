import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';

/**
 * Xuất nội dung HTML element ra file PDF
 * @param element - DOM element cần chụp
 * @param filename - Tên file PDF (không cần đuôi .pdf)
 */
export const exportToPDF = async (element: HTMLElement, filename: string): Promise<void> => {
  try {
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
      unit: 'px',
      format: [canvas.width / 2, canvas.height / 2],
    });

    pdf.addImage(imgData, 'PNG', 0, 0, canvas.width / 2, canvas.height / 2);
    pdf.save(`${filename}.pdf`);
  } catch (error) {
    console.error('Lỗi xuất PDF:', error);
    throw new Error('Xuất PDF thất bại. Vui lòng thử lại.');
  }
};

/**
 * Xuất dữ liệu mảng object ra file Excel (.xlsx)
 * @param data - Mảng object dữ liệu
 * @param filename - Tên file (không cần đuôi .xlsx)
 * @param sheetName - Tên sheet (mặc định 'Sheet1')
 */
export const exportToExcel = (
  data: Record<string, unknown>[],
  filename: string,
  sheetName = 'Sheet1'
): void => {
  try {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    XLSX.writeFile(workbook, `${filename}.xlsx`);
  } catch (error) {
    console.error('Lỗi xuất Excel:', error);
    throw new Error('Xuất Excel thất bại. Vui lòng thử lại.');
  }
};

/**
 * Tạo tên file theo định dạng chuẩn
 * @param tab - Tên tab (nhan-su, tien-luong, cham-cong, co-tuc)
 * @param month - Tháng (1-12)
 * @param year - Năm
 */
export const buildExportFilename = (tab: string, month: number, year: number): string => {
  const mm = String(month).padStart(2, '0');
  return `bao-cao-${tab}-thang${mm}-nam${year}`;
};
