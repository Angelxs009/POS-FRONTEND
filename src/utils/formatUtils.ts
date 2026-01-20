import { format, parseISO } from 'date-fns';

/**
 * Formatea un número como moneda USD
 */
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('es-EC', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

/**
 * Formatea una fecha en formato DD/MM/YYYY HH:mm
 */
export const formatDate = (date: string | Date): string => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return format(dateObj, 'dd/MM/yyyy HH:mm');
  } catch {
    return 'Fecha inválida';
  }
};

/**
 * Formatea una fecha en formato corto DD/MM/YYYY
 */
export const formatDateShort = (date: string | Date): string => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return format(dateObj, 'dd/MM/yyyy');
  } catch {
    return 'Fecha inválida';
  }
};

/**
 * Formatea cédula con guiones (ejemplo: 1234567890 → 123-456-7890)
 */
export const formatCedula = (cedula: string): string => {
  if (!cedula) return '';
  
  // Remover caracteres no numéricos
  const clean = cedula.replace(/\D/g, '');
  
  // Formatear según longitud
  if (clean.length === 10) {
    // Cédula: XXX-XXX-XXXX
    return clean.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3');
  } else if (clean.length === 13) {
    // RUC: XXXX-XXXX-XXXXX
    return clean.replace(/(\d{4})(\d{4})(\d{5})/, '$1-$2-$3');
  }
  
  return cedula;
};

/**
 * Calcula el IVA de un subtotal
 */
export const calculateIVA = (subtotal: number, ivaRate: number = 0.15): number => {
  return subtotal * ivaRate;
};

/**
 * Valida una cédula ecuatoriana
 * @param cedula - Cédula de 10 dígitos
 * @returns true si es válida
 */
export const validateCedula = (cedula: string): boolean => {
  if (!cedula) return false;
  
  const clean = cedula.replace(/\D/g, '');
  
  // Debe tener 10 dígitos
  if (clean.length !== 10) return false;
  
  // Los dos primeros dígitos deben ser válidos (01-24)
  const provincia = parseInt(clean.substring(0, 2));
  if (provincia < 1 || provincia > 24) return false;
  
  // Algoritmo de validación del dígito verificador
  const coeficientes = [2, 1, 2, 1, 2, 1, 2, 1, 2];
  let suma = 0;
  
  for (let i = 0; i < 9; i++) {
    let valor = parseInt(clean.charAt(i)) * coeficientes[i];
    if (valor >= 10) {
      valor -= 9;
    }
    suma += valor;
  }
  
  const residuo = suma % 10;
  const digitoVerificador = residuo === 0 ? 0 : 10 - residuo;
  
  return digitoVerificador === parseInt(clean.charAt(9));
};

/**
 * Valida un RUC ecuatoriano (simplificado)
 * @param ruc - RUC de 13 dígitos
 * @returns true si tiene formato válido
 */
export const validateRUC = (ruc: string): boolean => {
  if (!ruc) return false;
  
  const clean = ruc.replace(/\D/g, '');
  
  // Debe tener 13 dígitos
  if (clean.length !== 13) return false;
  
  // Los 10 primeros dígitos deben ser una cédula válida
  const cedula = clean.substring(0, 10);
  if (!validateCedula(cedula)) return false;
  
  // Los últimos 3 dígitos deben ser 001
  return clean.substring(10) === '001';
};

/**
 * Valida cédula o RUC según longitud
 */
export const validateIdentificacion = (identificacion: string): boolean => {
  const clean = identificacion.replace(/\D/g, '');
  
  if (clean.length === 10) {
    return validateCedula(clean);
  } else if (clean.length === 13) {
    return validateRUC(clean);
  }
  
  return false;
};

/**
 * Genera nombre completo a partir de un cliente
 */
export const getFullName = (
  nombre1?: string,
  nombre2?: string,
  apellido1?: string,
  apellido2?: string
): string => {
  const nombres = [nombre1, nombre2].filter(Boolean).join(' ');
  const apellidos = [apellido1, apellido2].filter(Boolean).join(' ');
  return `${nombres} ${apellidos}`.trim();
};

/**
 * Trunca texto a una longitud máxima
 */
export const truncate = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
};

/**
 * Formatea número de teléfono (09XX XXX XXX)
 */
export const formatTelefono = (telefono: string): string => {
  if (!telefono) return '';
  
  const clean = telefono.replace(/\D/g, '');
  
  if (clean.length === 10) {
    return clean.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3');
  }
  
  return telefono;
};
