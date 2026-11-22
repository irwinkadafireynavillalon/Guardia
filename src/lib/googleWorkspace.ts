/**
 * Módulo de Integración con Google Workspace (Google Drive y Gmail)
 * 
 * Cumple con los requerimientos de la skill workspace-integration:
 * - Autenticación con token de acceso obtenido en el cliente
 * - Confirmación obligatoria del usuario antes de mutar o enviar datos
 * - Guardado de archivos APK en Google Drive
 * - Envío del APK como adjunto por correo electrónico a través de Gmail
 */

import { generateOrquestadorApk } from './apkGenerator';

export interface DriveUploadResult {
  id: string;
  name: string;
  webViewLink?: string;
  sizeBytes: number;
}

export interface GmailSendResult {
  id: string;
  threadId: string;
  to: string;
  subject: string;
}

/**
 * 1. GUARDAR APK EN GOOGLE DRIVE
 * Sube el paquete 'Orquestador-IA-v1.0.apk' a la unidad de Google Drive del usuario.
 */
export async function uploadApkToGoogleDrive(
  accessToken: string,
  customFilename?: string
): Promise<DriveUploadResult> {
  const apkInfo = generateOrquestadorApk();
  const filename = customFilename || apkInfo.filename;

  const metadata = {
    name: filename,
    mimeType: 'application/vnd.android.package-archive',
    description: 'Paquete de instalación APK de Orquestador IA con reglamento de 9 puntos y motor Gemma 4.',
  };

  const boundary = '-------314159265358979323846';
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  // Convertir blob a base64
  const arrayBuffer = await apkInfo.blob.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);
  let binaryString = '';
  for (let i = 0; i < bytes.length; i++) {
    binaryString += String.fromCharCode(bytes[i]);
  }
  const base64Data = btoa(binaryString);

  const multipartRequestBody =
    delimiter +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify(metadata) +
    delimiter +
    'Content-Type: application/vnd.android.package-archive\r\n' +
    'Content-Transfer-Encoding: base64\r\n\r\n' +
    base64Data +
    closeDelimiter;

  const response = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body: multipartRequestBody,
    }
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData?.error?.message ||
        `Error al guardar en Google Drive: HTTP ${response.status}`
    );
  }

  const result = await response.json();
  return {
    id: result.id,
    name: result.name,
    webViewLink: result.webViewLink || `https://drive.google.com/file/d/${result.id}/view`,
    sizeBytes: apkInfo.sizeBytes,
  };
}

/**
 * 2. COMPARTIR APK POR CORREO ELECTRÓNICO (GMAIL API)
 * Construye un mensaje RFC 2822 multipart/mixed con el APK adjunto y lo envía.
 */
export async function sendApkViaGmail(
  accessToken: string,
  toEmail: string,
  subject: string,
  messageBody: string,
  senderEmail?: string
): Promise<GmailSendResult> {
  const apkInfo = generateOrquestadorApk();
  const boundary = `===_Part_${Date.now()}_===`;

  // Convertir blob a base64
  const arrayBuffer = await apkInfo.blob.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);
  let binaryString = '';
  for (let i = 0; i < bytes.length; i++) {
    binaryString += String.fromCharCode(bytes[i]);
  }
  const base64Apk = btoa(binaryString);

  const defaultBody = messageBody || 
    `Hola,\n\nTe comparto el paquete de instalación en formato APK de la aplicación "Orquestador IA".\n\n` +
    `• Aplicación: Orquestador IA (Gemma 4 & Gemini)\n` +
    `• Versión: 1.0.0\n` +
    `• Paquete: com.orquestador.ia.app\n` +
    `• Archivo adjunto: ${apkInfo.filename}\n\n` +
    `Saludos cordiales,\nTu Orquestador IA`;

  const emailLines = [
    `To: ${toEmail}`,
    `Subject: =?UTF-8?B?${btoa(unescape(encodeURIComponent(subject || 'Paquete de instalación APK: Orquestador IA')))}?=`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: 7bit',
    '',
    defaultBody,
    '',
    `--${boundary}`,
    `Content-Type: application/vnd.android.package-archive; name="${apkInfo.filename}"`,
    'Content-Transfer-Encoding: base64',
    `Content-Disposition: attachment; filename="${apkInfo.filename}"`,
    '',
    base64Apk,
    '',
    `--${boundary}--`,
  ];

  const rawEmail = emailLines.join('\r\n');

  // Convertir a base64url (RFC 4648 §5)
  const base64UrlRaw = btoa(unescape(encodeURIComponent(rawEmail)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ raw: base64UrlRaw }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData?.error?.message ||
        `Error al enviar correo por Gmail: HTTP ${response.status}`
    );
  }

  const result = await response.json();
  return {
    id: result.id,
    threadId: result.threadId,
    to: toEmail,
    subject: subject || 'Paquete APK: Orquestador IA',
  };
}
