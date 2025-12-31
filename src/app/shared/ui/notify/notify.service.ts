import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';

@Injectable({ providedIn: 'root' })
export class NotifyService {
  toastSuccess(title: string) {
    return Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title,
      showConfirmButton: false,
      timer: 1800,
      timerProgressBar: true,
    });
  }

  toastError(title: string) {
    return Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'error',
      title,
      showConfirmButton: false,
      timer: 2200,
      timerProgressBar: true,
    });
  }

  confirmDelete(entity = 'item') {
    return Swal.fire({
      icon: 'warning',
      title: `¿Eliminar ${entity}?`,
      text: 'Esta acción no se puede deshacer (demo).',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      reverseButtons: true,
    });
  }

  loading(title = 'Procesando...') {
    return Swal.fire({
      title,
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });
  }

  close() {
    Swal.close();
  }
}
