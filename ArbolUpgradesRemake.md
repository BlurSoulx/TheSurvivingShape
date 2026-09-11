# REFACCIÓN DEL ÁRBOL DE UPGRADES

Ya existe un sistema de upgrades funcional en el proyecto.

Quiero que rehagas principalmente la representación visual y la lógica de progresión del árbol de upgrades para convertirlo en un árbol de habilidades/progresión visual como el de la imagen de referencia.

IMPORTANTE:

NO quiero que simplemente hagas una lista de upgrades conectados.

Quiero un árbol de progresión que se vaya construyendo progresivamente a medida que el jugador compra upgrades.

La referencia visual debe tomarse principalmente por:

* estructura
* composición
* forma de los nodos
* conexiones
* ramificaciones
* progresión visual
* distribución espacial

NO es necesario copiar los colores de la referencia.

---

# OBJETIVO VISUAL

La pantalla debe representar un gran árbol de upgrades.

Cada upgrade es un nodo cuadrado.

Conceptualmente:

```text
                 □
                 │
          □──────□──────□
                 │
              □──┴──□
                 │
                 □
```

Pero el árbol debe poder ramificarse mucho más:

```text
                    □
                    │
              ┌─────┴─────┐
              │           │
              □           □
              │           │
          ┌───┴───┐       □
          │       │       │
          □       □       □
          │
       ┌──┴──┐
       □     □
```

No tiene que ser necesariamente simétrico.

La posición de cada upgrade debe formar parte de la definición del árbol para poder diseñar manualmente una composición interesante.

---

# REGLA MÁS IMPORTANTE: EL ÁRBOL SE DESCUBRE PROGRESIVAMENTE

Al comenzar una partida nueva:

**NO mostrar el árbol completo.**

Debe existir únicamente el nodo inicial.

Por ejemplo:

```text
           
           
           
           
             [ ◎ ]
           
           
           
           
```

Nada más.

No mostrar:

* nodos futuros
* líneas futuras
* iconos futuros
* conexiones bloqueadas
* placeholders de nodos

Los elementos todavía desconocidos deben estar completamente ocultos.

---

# REVELACIÓN DE NODOS

Cuando el jugador compra/desbloquea un nodo:

1. El nodo pasa a estado `unlocked`.
2. Se comprueba qué nodos hijos tiene.
3. Los hijos pasan a estado `available`.
4. Los hijos aparecen visualmente.
5. Las conexiones entre el nodo comprado y esos hijos aparecen.
6. La aparición debe tener una pequeña animación.

Ejemplo inicial:

```text
                 [ ◎ ]
```

El jugador compra el nodo.

Ahora aparece:

```text
              [ □ ]
                 │
              [ ◎ ]
                 │
              [ □ ]
```

Si el nodo raíz tiene tres hijos:

```text
             [ □ ]

               │
        [ □ ]──[ ◎ ]──[ □ ]

```

Los tres hijos aparecen al desbloquear el nodo padre.

---

# LA LÍNEA TAMBIÉN DEBE SER REVELADA

Una conexión nunca debe existir visualmente antes de que el hijo sea visible.

Incorrecto:

```text
              □
              │
              │
              │
              ?
```

Correcto:

```text
              □
              │
              □
```

La línea y el nodo hijo deben formar parte de la misma acción de revelación.

La animación ideal sería:

```text
padre
  │
  │   ← la línea se dibuja
  │
  □   ← aparece el nuevo nodo
```

Puede utilizarse una animación de `stroke-dashoffset` en SVG para simular que la conexión se dibuja.

---

# ESTADOS DE LOS NODOS

Cada nodo debe tener como mínimo estos estados lógicos:

## Hidden

El jugador todavía no tiene acceso a este nodo.

No debe renderizarse.

No ocupa espacio visual.

No debe existir una conexión visible hacia él.

---

## Available

El nodo acaba de ser revelado y puede comprarse.

Debe ser claramente visible.

Debe tener:

* cuadrado
* icono
* hover
* cursor interactivo
* coste
* estado visual de disponible

---

## Unlocked

El jugador ya compró el upgrade.

Debe tener un estado visual diferente.

Por ejemplo:

```text
AVAILABLE

┌──────┐
│  ⚔   │
└──────┘


UNLOCKED

┌──────┐
│  ✓   │
└──────┘
```

El diseño exacto queda a criterio del proyecto, pero debe ser evidente qué nodos están comprados.

---

# NODOS

Cada upgrade debe representarse mediante un cuadrado.

No utilizar tarjetas grandes para cada upgrade.

La representación principal debe ser compacta como en la referencia:

```text
┌─────────┐
│         │
│   ICON  │
│         │
└─────────┘
```

El icono es el elemento visual principal.

El nombre y la descripción pueden mostrarse mediante:

* tooltip
* panel lateral
* panel inferior
* popup

pero NO convertir cada nodo en una tarjeta grande.

El árbol debe poder contener muchos nodos.

---

# ICONOS

Cada upgrade debe tener un icono.

Inicialmente se pueden utilizar iconos simples existentes en el proyecto o símbolos temporales.

La arquitectura debe permitir posteriormente utilizar:

* SVG
* imágenes
* iconos propios

No hardcodear el icono directamente dentro de cada componente.

El dato del upgrade debería contener algo equivalente a:

```js
{
    id: "damage_01",
    name: "Damage",
    icon: "...",
    description: "...",
    cost: 10,
    parent: "root",
    position: {
        x: 300,
        y: 200
    }
}
```

La estructura exacta puede ser diferente, pero la información debe estar separada de la representación visual.

---

# ESTRUCTURA DE DATOS

El árbol debe ser DATA-DRIVEN.

No quiero que la IA tenga que escribir manualmente:

```js
createUpgrade(...)
createUpgrade(...)
createUpgrade(...)
```

en diferentes lugares del código.

Debe existir una definición central del árbol.

Por ejemplo:

```js
const UPGRADE_TREE = {
    root: {
        id: "root",
        children: [
            "damage_01",
            "fire_rate_01",
            "health_01"
        ]
    },

    damage_01: {
        id: "damage_01",
        parent: "root",
        children: [
            "damage_02",
            "projectile_size_01"
        ]
    },

    fire_rate_01: {
        id: "fire_rate_01",
        parent: "root",
        children: [
            "fire_rate_02"
        ]
    }
};
```

No es obligatorio utilizar exactamente esta estructura.

Lo importante es que:

**el árbol debe estar definido como datos y no como HTML escrito manualmente.**

---

# POSICIONES

Cada nodo debe tener una posición dentro de un espacio virtual del árbol.

Por ejemplo:

```js
position: {
    x: 0,
    y: 0
}
```

El árbol no debe depender exclusivamente de `top/left` escritos directamente en CSS.

La posición debe formar parte de los datos del árbol.

Esto permitirá posteriormente:

* mover nodos
* añadir ramas
* cambiar el diseño
* hacer árboles grandes
* guardar diferentes árboles
* crear distintas categorías

---

# NO HACER UN AUTO-LAYOUT COMPLEJO

No implementar todavía un algoritmo tipo D3 para intentar calcular automáticamente toda la estructura.

Quiero tener control artístico sobre dónde aparece cada nodo.

Por lo tanto:

```text
upgrade data
      ↓
position in virtual tree
      ↓
DOM node
```

Las posiciones pueden estar diseñadas manualmente.

Esto es importante porque el objetivo es que el árbol tenga una composición parecida a un árbol tecnológico de videojuego, no a un organigrama automático.

---

# SISTEMA DE CONEXIONES

Las conexiones deben realizarse mediante una capa SVG.

La estructura conceptual debe ser:

```html
<div class="tree-viewport">

    <div class="tree-content">

        <svg class="tree-connections">
            ...
        </svg>

        <div class="tree-nodes">
            ...
        </div>

    </div>

</div>
```

El SVG debe estar detrás de los nodos.

Los nodos deben permanecer como elementos HTML normales.

Esto permite:

* hover
* click
* accesibilidad
* tooltips
* animaciones CSS
* interacción normal

---

# CONEXIONES ORTOGONALES

MUY IMPORTANTE:

No utilizar simplemente una línea diagonal entre los centros de dos nodos.

Quiero conexiones parecidas a la referencia:

```text
     □
     │
     │
 ┌───┴───┐
 │       │
 □       □
```

Las conexiones deben utilizar segmentos:

* verticales
* horizontales
* giros de 90 grados

Por ejemplo:

```text
Parent
  │
  │
  ├──────── Child A
  │
  └──────── Child B
```

Para una conexión simple:

```text
Parent
  │
  │
  Child
```

Para una ramificación:

```text
           Parent
              │
              │
        ┌─────┴─────┐
        │           │
      Child A     Child B
```

Utilizar SVG `<path>` en lugar de `<line>` cuando sea necesario.

---

# CONEXIONES DINÁMICAS

No hardcodear las coordenadas de las líneas.

Las líneas deben calcularse utilizando la posición real de los nodos.

Conceptualmente:

```text
parent DOM element
        ↓
obtener posición
        ↓
child DOM element
        ↓
obtener posición
        ↓
calcular path SVG
        ↓
renderizar conexión
```

Si posteriormente se cambia la posición de un nodo, la conexión debe actualizarse.

---

# SVG + HTML

La arquitectura debe ser:

```text
TREE VIEWPORT
│
└── TREE CONTENT
    │
    ├── SVG CONNECTION LAYER
    │
    └── HTML NODE LAYER
```

No dibujar los upgrades directamente dentro de Canvas.

Los upgrades deben continuar siendo HTML/CSS.

El SVG se utiliza exclusivamente para las conexiones.

---

# ¿USAR CSS ANCHOR POSITIONING?

CSS Anchor Positioning puede utilizarse si resulta útil para elementos auxiliares.

Sin embargo:

**NO convertir Anchor Positioning en un requisito fundamental del sistema.**

El sistema principal debe seguir funcionando mediante:

* HTML
* CSS
* SVG
* JavaScript

Anchor Positioning puede utilizarse para:

* tooltips
* paneles asociados a nodos
* elementos secundarios
* posicionamiento auxiliar

pero la posición del árbol y las conexiones deben ser controladas por el sistema del árbol.

No sacrificar compatibilidad o simplicidad solamente por utilizar una API nueva.

---

# VIEWPORT DEL ÁRBOL

El árbol debe existir dentro de un viewport.

El viewport representa la zona visible de la pantalla.

El árbol puede ser mucho más grande que el viewport.

Conceptualmente:

```text
┌───────────────────────────────┐
│                               │
│       TREE VIEWPORT            │
│                               │
│          ┌───┐                │
│          │ □ │                │
│          └───┘                │
│             │                 │
│       ┌─────┴─────┐           │
│       │           │           │
│      [□]         [□]          │
│                               │
└───────────────────────────────┘
```

Debe poder navegarse por el árbol.

Si el proyecto ya tiene navegación de árbol implementada, conservarla y adaptarla.

Si no existe:

* permitir arrastrar para hacer pan
* permitir WASD si ya es parte de los controles del juego
* permitir zoom si resulta necesario

El movimiento del árbol no debe modificar las posiciones lógicas de los upgrades.

Debe moverse todo el `tree-content`.

---

# ZOOM

Si se implementa zoom:

```text
viewport
    ↓
tree-content
    ↓
scale
```

No recalcular individualmente todos los nodos.

Aplicar la transformación al contenedor del árbol.

Por ejemplo conceptualmente:

```css
.tree-content {
    transform:
        translate(...)
        scale(...);
}
```

El SVG y los nodos deben moverse y escalar juntos.

---

# REVELACIÓN PROGRESIVA

Crear una función central equivalente a:

```js
unlockUpgrade(id)
```

Cuando se desbloquea:

```text
upgrade
   ↓
mark unlocked
   ↓
find children
   ↓
reveal children
   ↓
create nodes
   ↓
create connections
   ↓
animate
```

No crear previamente todo el DOM del árbol si los nodos todavía están ocultos.

La intención es que el árbol realmente se construya progresivamente.

---

# IMPORTANTE: NO USAR DISPLAY NONE PARA TODO EL SISTEMA

Los nodos que todavía no se han descubierto pueden no existir en el DOM.

La preferencia es:

```text
hidden upgrade
    ↓
not rendered
```

Cuando se desbloquea su padre:

```text
data
 ↓
create DOM node
 ↓
insert into tree
 ↓
animate
```

Esto hace que el comportamiento sea más claro.

Sin embargo, si la arquitectura actual necesita mantenerlos en el DOM, se puede utilizar un estado `hidden`.

Lo importante es que visualmente sean completamente inexistentes hasta ser revelados.

---

# ANIMACIÓN DE REVELACIÓN

Cuando un upgrade aparece:

1. La conexión comienza a dibujarse.
2. El nodo aparece al final de la conexión.
3. El nodo hace una pequeña animación de entrada.

Por ejemplo:

```text
Parent
  │
  │
  └───→ [□]
```

La animación debe ser sutil.

No utilizar animaciones exageradas.

La sensación buscada es:

**"Acabo de desbloquear una nueva parte del árbol."**

---

# ÁRBOL INICIAL

Para probar el sistema, crear inicialmente únicamente:

```text
                ┌─────────┐
                │         │
                │  ROOT   │
                │         │
                └─────────┘
```

Nada más.

Después configurar temporalmente el root con tres hijos:

```text
                  ROOT
                    │
          ┌─────────┼─────────┐
          │         │         │
         [□]       [□]       [□]
```

Los tres deben estar ocultos inicialmente.

Después de comprar ROOT:

```text
                  ROOT
                    │
          ┌─────────┼─────────┐
          │         │         │
        DAMAGE    ATTACK     HEALTH
```

Después comprar DAMAGE:

```text
                  ROOT
                    │
                  DAMAGE
                    │
              ┌─────┴─────┐
              │           │
            DAMAGE II   PROJECTILE
```

Mientras que los hijos de ATTACK y HEALTH todavía no han sido revelados.

Esto es MUY IMPORTANTE.

No debe revelarse todo el segundo nivel simplemente porque ROOT fue comprado.

Solo deben revelarse los hijos directos del nodo comprado.

---

# RAMIFICACIÓN

El sistema debe soportar:

```text
                ROOT
                  │
          ┌───────┼───────┐
          │       │       │
          A       B       C
          │               │
       ┌──┴──┐         ┌──┴──┐
       D     E         F     G
       │
     ┌─┴─┐
     H   I
```

Cada nodo puede tener:

* 0 hijos
* 1 hijo
* 2 hijos
* 3 hijos
* más hijos

No asumir que todos los nodos tienen la misma cantidad de hijos.

---

# PRE-REQUISITOS

El sistema debe diferenciar entre:

```text
hidden
available
unlocked
```

Un nodo `available` significa:

```text
su padre/prerequisito ya fue desbloqueado
```

Un nodo `unlocked` significa:

```text
el jugador ya lo compró
```

El coste y la lógica de compra existentes deben conservarse.

No eliminar el sistema económico existente.

---

# NO ROMPER EL SISTEMA ACTUAL

Antes de modificar el código:

1. Inspecciona la arquitectura actual.
2. Localiza dónde están definidos los upgrades.
3. Localiza dónde se compran.
4. Localiza cómo se guarda el estado.
5. Localiza cómo se aplican los efectos.
6. Localiza el código actual del árbol visual.
7. Identifica qué puede reutilizarse.

No reemplaces sistemas funcionales sin necesidad.

La refactorización debe centrarse principalmente en:

* visualización
* estructura del árbol
* conexiones
* estados
* revelación progresiva

El sistema de economía y aplicación de upgrades debe continuar funcionando.

---

# SEPARACIÓN DE RESPONSABILIDADES

Intentar mantener esta separación:

```text
Upgrade Data
    ↓
Upgrade Tree State
    ↓
Upgrade Tree Renderer
    ↓
DOM / SVG
```

Por ejemplo:

### Upgrade Data

Define:

* id
* nombre
* icono
* coste
* descripción
* posición
* hijos

### Upgrade State

Gestiona:

* hidden
* available
* unlocked

### Upgrade Tree Renderer

Gestiona:

* crear nodo
* eliminar nodo
* actualizar nodo
* crear conexión
* eliminar conexión
* animaciones

### Upgrade System

Gestiona:

* coste
* compra
* aplicación del efecto

No mezclar toda esta lógica en un único archivo.

---

# RESPONSIVE

El árbol debe funcionar independientemente del tamaño del viewport.

Las posiciones internas del árbol deben utilizar un sistema de coordenadas propio.

Por ejemplo:

```text
tree world coordinates

ROOT = 0,0

UPGRADE A = -300,200

UPGRADE B = 0,200

UPGRADE C = 300,200
```

El viewport simplemente muestra una parte de este espacio.

Esto es preferible a utilizar porcentajes relativos a la pantalla para cada nodo.

---

# OBJETIVO FINAL

Quiero que el resultado visual se sienta como un auténtico:

**TECH TREE / SKILL TREE**

y no como:

**GRID DE BOTONES DE UPGRADES.**

La diferencia es fundamental.

El jugador debe sentir que está:

> descubriendo y construyendo un árbol de progresión.

No simplemente comprando mejoras en una tienda.

---

# CHECKLIST DE ACEPTACIÓN

La implementación NO se considera terminada hasta que:

* [ ] Al comenzar solamente existe el nodo ROOT.
* [ ] Los upgrades futuros están completamente ocultos.
* [ ] ROOT puede comprarse.
* [ ] Comprar ROOT revela únicamente sus hijos directos.
* [ ] Las conexiones aparecen junto con los hijos.
* [ ] Las conexiones son ortogonales, no diagonales.
* [ ] Los nodos son cuadrados.
* [ ] Los nodos contienen iconos.
* [ ] Los nodos tienen estados visuales diferenciados.
* [ ] Un nodo comprado revela únicamente sus propios hijos.
* [ ] Las ramas pueden tener diferentes cantidades de hijos.
* [ ] Los nodos pueden tener subramas.
* [ ] Las posiciones pertenecen al árbol y no a la pantalla.
* [ ] El árbol puede ser más grande que el viewport.
* [ ] El árbol puede desplazarse.
* [ ] SVG se utiliza para las conexiones.
* [ ] HTML/CSS se utiliza para los nodos.
* [ ] El sistema de compra existente continúa funcionando.
* [ ] Los efectos de los upgrades continúan funcionando.
* [ ] Los costes continúan funcionando.
* [ ] El estado de upgrades continúa guardándose correctamente.
* [ ] No se muestran conexiones hacia contenido que todavía no fue descubierto.
* [ ] La aparición de nuevos nodos tiene una animación pequeña y limpia.
* [ ] No se ha introducido una librería pesada solamente para resolver el árbol.

---

# ORDEN DE IMPLEMENTACIÓN

No intentes solucionar todo de una vez.

Hazlo en este orden:

## PASO 1

Inspeccionar el sistema actual y explicar brevemente qué partes se pueden reutilizar.

NO modificar código todavía.

## PASO 2

Implementar el modelo de datos del árbol.

## PASO 3

Implementar el nodo raíz.

Debe funcionar completamente solo.

## PASO 4

Implementar la creación dinámica de hijos.

## PASO 5

Implementar SVG para conexiones.

## PASO 6

Implementar conexiones ortogonales.

## PASO 7

Implementar estados:

```text
hidden
available
unlocked
```

## PASO 8

Implementar revelación progresiva.

## PASO 9

Implementar animaciones.

## PASO 10

Implementar navegación del árbol.

## PASO 11

Integrar completamente con el sistema de compra existente.

## PASO 12

Revisar responsive, rendimiento y limpieza del código.

---

# REGLA FINAL

NO quiero que generes un árbol completo de ejemplo estático y después simplemente ocultes partes.

Quiero que la arquitectura esté diseñada para que:

```text
UPGRADE PURCHASE
       ↓
TREE STATE CHANGES
       ↓
NEW NODES BECOME AVAILABLE
       ↓
DOM NODES ARE CREATED
       ↓
CONNECTIONS ARE CREATED
       ↓
TREE EXPANDS
```

La expansión progresiva del árbol es una parte fundamental de la experiencia.

El resultado final debe recordar estructuralmente al árbol de referencia proporcionado: cuadrados pequeños con iconos, conexiones limpias, grandes espacios entre grupos, ramificaciones y un árbol que puede crecer progresivamente desde un único nodo central.

La parte que considero más importante

Yo no le pediría a la IA que "genere automáticamente un árbol bonito". Para este juego es mejor que cada upgrade tenga una posición definida:

{
    id: "damage_02",
    parent: "damage_01",
    position: { x: -260, y: 420 }
}

Así tú puedes diseñar el árbol prácticamente como si estuvieras haciendo un layout en Figma:

                         [ +HP ]
                            │
                            │
               [ +Damage ]──┼──[ +Fire Rate ]
                    │       │
               ┌────┘       └────┐
               │                  │
          [ +Projectile ]      [ +Crit ]
               │
          ┌────┴────┐
          │         │
      [ Pierce ] [ +Size ]

Y la progresión no tiene nada que ver con la posición. La posición dice dónde está visualmente; parent/children dice cómo se desbloquea.

Esto te da mucha libertad para diseñar después árboles bastante grandes.

Además, para las conexiones usaría SVG <path> + HTML nodes, no Canvas. El motivo es que los nodos seguirán siendo botones/elementos HTML normales y el SVG se puede recalcular cuando cambie el zoom, pan o layout. Es precisamente el tipo de separación que se utiliza en implementaciones de árboles de progresión: un sistema para los nodos y otro para renderizar las conexiones.

Y dejaría CSS Anchor Positioning como opcional, no como el núcleo. La tecnología es interesante y está mucho más madura actualmente, pero su principal fortaleza es precisamente "atar" elementos a otros elementos, mientras que aquí necesitamos además controlar una red de conexiones ortogonales y un espacio virtual navegable.

Si tu IA ya tiene implementado el árbol actual, lo ideal es que primero inspeccione su código y lo refactorice, en lugar de darle un sistema completamente nuevo que pueda romper los upgrades que ya tienes.
