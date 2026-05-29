import { Injectable } from '@angular/core';
import { driver } from 'driver.js';

@Injectable({
  providedIn: 'root',
})
export class TutorialService {
  startModelTour() {
    const driverObj = driver({
      showProgress: true,
      steps: [
        {
          popover: {
            title: '¡Bienvenido al modelador!',
            description:
              'Te mostraremos las principales herramientas para que puedas crear tu proyecto de forma rápida y sencilla.',
          },
        },
        {
          element: '#divmodelado',
          popover: {
            title: 'Área de construcción',
            description:
              'Este es tu espacio de trabajo principal. Aquí podrás diseñar y construir tu proyecto agregando bloques, muros y otros elementos.',
          },
        },
        {
          element: '#toolsdiv',
          popover: {
            title: 'Panel de herramientas',
            description:
              'Aquí encontrarás todas las herramientas disponibles para construir tu proyecto. Algunas se desbloquean a medida que avanzas en la construcción.',
            side: 'bottom',
          },
        },
        {
          element: '#tool1',
          popover: {
            title: 'Bloques estructurales',
            description:
              'Comienza tu proyecto colocando bloques. Puedes crear bloques completos o medios bloques para adaptarte a diferentes diseños.',
          },
        },
        {
          element: '#tool2',
          popover: {
            title: 'Construcción de muros',
            description:
              'Una vez hayas colocado la base necesaria de bloques, podrás levantar muros para definir los espacios de tu construcción.',
          },
        },
        {
          element: '#tool3',
          popover: {
            title: 'Puertas y ventanas',
            description:
              'Después de construir los muros, podrás agregar puertas y ventanas para personalizar y completar los ambientes.',
          },
        },
        {
          element: '#tool4',
          popover: {
            title: 'Agregar nuevos niveles',
            description:
              '¿Necesitas más espacio? Utiliza esta herramienta para construir pisos adicionales y expandir tu proyecto verticalmente.',
          },
        },
        {
          element: '#tool5',
          popover: {
            title: 'Guardar proyecto',
            description:
              'Guarda tu avance para continuar trabajando más tarde. Además, es un paso necesario antes de generar una cotización.',
          },
        },
        {
          element: '#tool6',
          popover: {
            title: 'Generar cotización',
            description:
              'Cuando hayas terminado tu diseño, podrás obtener una cotización estimada basada en los elementos utilizados en el proyecto.',
          },
        },
        {
          element: '#sidePanelModel',
          popover: {
            title: 'Gestión de pisos y visualización',
            description:
              'Administra los pisos construidos, ajusta su visibilidad, modifica la opacidad y consulta información relevante del proyecto.',
          },
        },
        {
          element: '#deleteMode',
          popover: {
            title: 'Modo eliminación',
            description:
              'Utiliza esta herramienta para eliminar bloques, muros, puertas, ventanas u otros elementos que ya no necesites.',
          },
        },
        {
          popover: {
            title: '¡Listo para construir!',
            description:
              'Ya conoces las herramientas principales. Comienza a diseñar tu proyecto y recuerda guardar tu progreso antes de generar la cotización.',
          },
        },
      ],
    });

    driverObj.drive();
  }
}
