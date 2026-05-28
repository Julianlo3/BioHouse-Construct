import { Injectable } from '@angular/core';
import {driver} from 'driver.js'

@Injectable({
  providedIn: 'root',
})
export class TutorialService {

  startModelTour(){
    const driverObj = driver({
      showProgress: true,
      steps:[{
        element: '#divmodelado',
        popover: {
          title: "Zona de trabajo",
          description: "Esta es tu zona de trabajo. Aquí pondrás tus bloques para que comiences a realizar tu proyecto deseado. "
        }
      },
      {element: '#toolsdiv',
        popover: {
          title: "Barra de herramientas",
          description: "Aqui están todas las herramientas que puedes utilizar. Algunas están bloquedas porque necesitan un paso anterior.",
          side: 'bottom'
        }
      },
      {
        element: '#tool1',
        popover:{
          title: "Bloques",
          description: "Esta herramienta sirve para crear dos tipos de bloque: completo y bloque medio"
        }
      },
      {
        element: '#tool2',
        popover:{
          title: "Muros",
          description: "Despúes de construir 4 muros, se puede levantar muros."
        }
      },
       {
        element: '#tool3',
        popover:{
          title: "Decoraciones",
          description: "Cuando ya se construye los muros, se pueden construir puertas o ventanas"
        }
      },
       {
        element: '#tool4',
        popover:{
          title: "Nuevos pisos",
          description: "Si se desea construir otro piso, use está herramienta junto con las anteriores"
        }
      },
       {
        element: '#tool5',
        popover:{
          title: "Guardar tu proyecto",
          description: "Para que no pierdas tu proyecto, ¡guardalo!.Es necesario para realizar la cotización"
        }
      },
       {
        element: '#tool6',
        popover:{
          title: "Cotización",
          description: "Al finalizar tu proyecto, cotiza el precio de tu sueño"
        }
      },
       {
        element: '#sidePanelModel',
        popover:{
          title: "Pisos, guías e info",
          description: "En esta sección podrás seleccionar los diferentes pisos CONSTRUIDOS, cambiar la opacidad de los mismos y otros valores."
        }
      },
      {
        element: '#deleteMode',
        popover:{
          title: "Eliminar",
          description:"Herramiento exclusiva para borrar bloques y decoraciones"
        }
      }
      ]
    });

    driverObj.drive();
  }

  
}
