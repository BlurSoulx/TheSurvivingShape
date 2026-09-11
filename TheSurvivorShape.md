# Desarrollo de un juego 2D de supervivencia y defensa basado en formas geométricas

Quiero desarrollar un pequeño videojuego web 2D inspirado en el género de supervivencia tipo *Vampire Survivors*, pero con una identidad propia basada completamente en formas geométricas simples.

El objetivo principal es mantener el proyecto pequeño, claro, modular y fácil de ampliar. No quiero sobreingeniería ni sistemas innecesariamente complejos.

## Stack obligatorio

* HTML5 semántico para la estructura de la interfaz.
* CSS moderno para toda la UI.
* JavaScript moderno con ES Modules.
* HTML5 Canvas 2D para absolutamente todo lo relacionado con el mundo del juego.
* No utilizar React, Vue, Svelte ni otros frameworks.
* No utilizar motores de videojuegos.
* No utilizar Three.js.
* No utilizar librerías externas salvo que sean realmente necesarias.
* Usar APIs modernas del navegador cuando aporten valor.
* El juego debe ejecutarse directamente en navegador.
* Separar claramente la lógica del juego, entidades, renderizado, input, UI y configuración.

La prioridad es que el código sea legible, mantenible y fácil de modificar.

---

# CONCEPTO DEL JUEGO

El jugador controla una pequeña figura circular que debe defender una base situada en el centro del mapa.

El mapa es un espacio 2D visto desde arriba.

El jugador:

* Se mueve con WASD.
* Apunta utilizando el mouse.
* Dispara con click izquierdo.
* Puede desplazarse libremente alrededor de la base.
* Debe sobrevivir a oleadas de enemigos.
* Los enemigos intentan principalmente alcanzar y destruir la base.
* El jugador debe decidir cuándo enfrentarse a los enemigos y cuándo proteger la base.

La base será inicialmente una figura geométrica simple situada en el centro del mapa.

No necesitamos gráficos complejos. Todo debe construirse mediante Canvas:

* círculos
* cuadrados
* triángulos
* rombos
* pentágonos
* hexágonos
* estrellas
* líneas
* polígonos
* partículas simples

La estética debe ser deliberadamente minimalista y geométrica.

---

# PROGRESIÓN PRINCIPAL

El juego utiliza una progresión por niveles.

La idea inicial es:

### Niveles 1-4

Solamente aparecen enemigos de tipo cuadrado.

Cada nivel aumenta progresivamente:

* cantidad de enemigos
* vida
* velocidad
* frecuencia de aparición
* dificultad general

### Nivel 5

Aparece un boss cuadrado gigante.

El boss debe ser considerablemente más grande y resistente que los enemigos normales.

Al derrotarlo:

* se desbloquea el siguiente tipo de enemigo
* se puede desbloquear una recompensa
* comienza una nueva etapa de progresión

### Nivel 6

Ahora pueden aparecer:

* cuadrados
* triángulos

### Niveles 6-9

Se continúa aumentando la dificultad.

### Nivel 10

Aparece el boss correspondiente al nuevo tipo de enemigo desbloqueado.

Después del boss se desbloquea otra forma.

La estructura debe continuar de esta manera.

---

# ORDEN INICIAL DE ENEMIGOS

Utilizar inicialmente este orden:

1. Cuadrado
2. Triángulo
3. Rombo
4. Pentágono
5. Hexágono
6. Estrella de 3 puntas
7. Estrella de 4 puntas
8. Estrella de 5 puntas
9. Estrella de 6 puntas
10. Estrella de 7 puntas
11. Estrella de 8 puntas
12. Estrella de 9 puntas
13. Estrella de 10 puntas

Este orden debe estar definido mediante datos/configuración y NO mediante código hardcodeado en diferentes partes del proyecto.

Por ejemplo, debe existir una configuración central similar conceptualmente a:

```js
const ENEMY_TYPES = [...]
```

Cada enemigo debe definir sus propiedades:

* id
* nombre
* forma
* tamaño
* vida
* velocidad
* daño
* recompensa
* comportamiento
* tipo de ataque
* dificultad
* color o apariencia
* si puede disparar
* cooldown de disparo
* velocidad de proyectil

No copies literalmente esta estructura si existe una arquitectura mejor, pero la información debe estar centralizada.

---

# FORMAS GEOMÉTRICAS

Crear un sistema genérico de renderizado de formas.

No quiero tener una función completamente diferente para cada enemigo si se puede reutilizar un sistema común.

Por ejemplo:

```js
drawPolygon(...)
drawStar(...)
drawCircle(...)
```

Un cuadrado puede ser un polígono de 4 lados.

Un triángulo puede ser un polígono de 3 lados.

Un hexágono puede utilizar el mismo sistema.

Las estrellas deben utilizar un generador de estrellas configurable:

```text
center
outerRadius
innerRadius
points
rotation
```

De esta forma una estrella de 3 puntas, 5 puntas o 10 puntas utiliza el mismo sistema.

---

# DIFICULTAD DE LOS ENEMIGOS

La regla general es:

Cuanto más avanzada sea la forma, más peligrosa debe ser.

Sin embargo, NO hacer que simplemente tengan muchísima vida.

La dificultad debe provenir de diferentes características.

Por ejemplo:

### Cuadrado

* lento
* poca vida
* ataque cuerpo a cuerpo
* comportamiento sencillo

### Triángulo

* ligeramente más rápido
* más vida
* ataque cuerpo a cuerpo

### Rombo

* rápido
* menor tamaño
* más difícil de golpear

### Pentágono

* más vida
* puede tener comportamiento diferente

### Hexágono

* rápido
* resistente
* puede comenzar a utilizar ataques a distancia

### Estrellas

Las estrellas deben convertirse progresivamente en enemigos más complejos.

Pueden introducir:

* mayor velocidad
* movimiento más impredecible
* ataques a distancia
* proyectiles
* patrones de movimiento
* mayor resistencia
* ataques especiales

No introducir todos estos sistemas al principio.

La dificultad debe crecer progresivamente.

---

# DOS CATEGORÍAS DE ENEMIGOS

Debe existir una distinción clara entre:

## Enemigos melee

Intentan llegar a la base o al jugador y hacer daño mediante contacto.

Ejemplo:

```text
enemigo → se aproxima → colisión → daño
```

## Enemigos ranged

Intentan mantenerse a cierta distancia y disparar proyectiles.

Ejemplo:

```text
enemigo
   ↓
  • • •  → proyectiles → jugador/base
```

El comportamiento de cada enemigo debe estar definido mediante datos.

Debe ser fácil convertir un enemigo melee en ranged sin reescribir toda la entidad.

---

# IA DE LOS ENEMIGOS

Inicialmente utilizar IA muy sencilla.

No crear pathfinding complejo.

Los enemigos deben poder:

1. aparecer fuera de la zona visible
2. localizar la base
3. desplazarse hacia ella
4. evitar atravesar la base
5. atacar cuando están suficientemente cerca

Algunos enemigos pueden priorizar al jugador.

La lógica debe ser extensible.

Por ejemplo:

```text
TARGET_BASE
TARGET_PLAYER
TARGET_NEAREST
```

Pero inicialmente utilizar principalmente la base como objetivo.

---

# BASE

La base está permanentemente situada en el centro del mapa.

Debe tener:

* vida
* vida máxima
* radio/tamaño
* estado de destrucción

Debe existir una UI mostrando su vida.

La partida termina si la vida de la base llega a 0.

Más adelante se podrán añadir upgrades para la base.

No implementar todavía sistemas complejos de construcción.

---

# JUGADOR

El jugador será un círculo.

Debe tener:

* posición
* velocidad
* radio
* vida
* vida máxima
* daño
* velocidad de disparo
* velocidad del proyectil
* alcance
* estadísticas modificables

Movimiento:

```text
W → arriba
A → izquierda
S → abajo
D → derecha
```

El movimiento debe ser independiente del framerate utilizando `deltaTime`.

El jugador debe apuntar hacia la posición del mouse.

El arma dispara desde el jugador hacia el cursor.

---

# SISTEMA DE DISPARO

Click izquierdo dispara un proyectil.

El proyectil debe:

* aparecer en la posición del jugador
* viajar hacia el mouse
* tener velocidad
* tener daño
* detectar colisiones
* desaparecer al impactar
* desaparecer después de cierta distancia o tiempo

Inicialmente utilizar proyectiles circulares pequeños.

No implementar armas complejas todavía.

Sin embargo, crear el sistema de manera que posteriormente puedan existir:

* proyectiles múltiples
* proyectiles perforantes
* proyectiles explosivos
* rebotes
* diferentes velocidades
* diferentes tamaños
* diferentes daños

---

# COLISIONES

No utilizar un sistema de física externo.

Crear colisiones simples matemáticas.

Como mínimo:

### Círculo contra círculo

```text
distance < radiusA + radiusB
```

### Círculo contra polígono

Inicialmente puede utilizarse una aproximación mediante radio de colisión.

La precisión visual no necesita coincidir perfectamente con el polígono.

Cada entidad debe tener:

```js
collisionRadius
```

Esto permite mantener el sistema sencillo y rápido.

---

# FRAGMENTOS

Cuando un enemigo muere, debe soltar un fragmento.

El fragmento representa la misma forma del enemigo, pero mucho más pequeño.

Ejemplo:

```text
CUADRADO enemigo
      ↓
   muere
      ↓
 pequeño fragmento cuadrado
```

Triángulo:

```text
△ enemigo
   ↓
 pequeño △
```

Estrella:

```text
★ enemigo
   ↓
 pequeña ★
```

Los fragmentos deben:

* aparecer cerca del enemigo muerto
* poder recogerse
* desaparecer al recogerlos
* incrementar el inventario/recurso correspondiente

Inicialmente puede existir un único recurso llamado:

```text
Fragments
```

Pero la arquitectura debe permitir posteriormente diferenciar:

```text
Square Fragment
Triangle Fragment
Diamond Fragment
...
```

---

# RECURSOS

Los fragmentos tendrán dos usos principales:

## Vender

El jugador puede vender fragmentos para obtener dinero/moneda.

## Crafting

Los fragmentos pueden utilizarse para fabricar objetos.

No implementar un sistema enorme de crafting inicialmente.

Crear solamente la infraestructura.

Ejemplo conceptual:

```text
10 Square Fragments
        ↓
     vender
        ↓
     +10 Coins
```

Más adelante:

```text
20 Square Fragments
+
10 Triangle Fragments
        ↓
      ITEM
```

---

# ECONOMÍA

Debe existir una moneda separada de los fragmentos.

Por ejemplo:

```text
Fragments → recurso
Coins → moneda
```

Los fragmentos se pueden vender para conseguir Coins.

Las Coins sirven para:

* comprar upgrades
* desbloquear mejoras
* comprar objetos

El sistema debe ser modular para poder añadir nuevas fuentes y gastos de moneda posteriormente.

---

# UPGRADES

La base será también el lugar donde se desbloquean/compran mejoras.

Debe existir una separación entre:

## Upgrades pasivas

Ejemplos:

* +10% daño
* +10% velocidad
* +10% velocidad de disparo
* +10% vida máxima
* +10% tamaño de proyectil
* +10% velocidad de proyectil
* +5% recolección

## Habilidades activas

Ejemplos futuros:

* explosión alrededor del jugador
* escudo temporal
* lluvia de proyectiles
* ataque circular
* torreta
* curación
* ralentización

NO implementar todas estas habilidades todavía.

Primero crear la arquitectura que permita agregarlas.

---

# SISTEMA DE NIVELES

Crear un sistema centralizado de niveles.

Debe conocer:

* nivel actual
* enemigos disponibles
* enemigos desbloqueados
* duración del nivel
* cantidad de enemigos
* multiplicadores de dificultad
* si es nivel de boss
* boss correspondiente

Ejemplo conceptual:

```text
Level 1
Square

Level 2
Square

Level 3
Square

Level 4
Square

Level 5
Square Boss

Level 6
Square + Triangle

Level 7
Square + Triangle

Level 8
Square + Triangle

Level 9
Square + Triangle

Level 10
Triangle Boss
```

Importante:

El boss debe corresponder al enemigo que se acaba de desbloquear durante esa etapa.

---

# SISTEMA DE OLEADAS

No quiero que todos los enemigos aparezcan de golpe.

Crear un `WaveManager` o sistema equivalente.

Debe controlar:

* cantidad de enemigos
* intervalo entre spawns
* tipos permitidos
* dificultad
* posiciones de aparición

Los enemigos deben aparecer alrededor de los bordes del área de juego.

No hacer que aparezcan directamente encima del jugador o de la base.

La cantidad y frecuencia deben aumentar progresivamente.

---

# BOSS

Cada nueva forma desbloqueada debe tener eventualmente su propio boss.

El boss utiliza la misma forma geométrica del enemigo correspondiente pero:

* mucho más grande
* mucha más vida
* más daño
* comportamiento especial
* barra de vida propia
* recompensas mayores

Ejemplo:

```text
△ normal
       ↓
△ grande
       ↓
△ BOSS
```

No crear un sistema diferente para cada boss.

Crear una entidad Boss reutilizable basada en las estadísticas del enemigo original.

El boss puede recibir modificadores:

```text
healthMultiplier
sizeMultiplier
damageMultiplier
speedMultiplier
```

Más adelante podrá tener ataques especiales.

---

# MAPA

El mapa inicialmente será infinito en apariencia, pero no necesitamos implementar un mundo infinito real.

El jugador se mueve dentro de un área grande.

El Canvas debe utilizar una cámara virtual:

```text
world coordinates
        ↓
camera
        ↓
screen coordinates
```

El jugador permanece aproximadamente en el centro de la pantalla mientras el mundo se desplaza.

Debe existir un sistema de cámara sencillo.

No utilizar un Canvas gigantesco como mapa.

---

# RENDERIZADO

Utilizar un loop basado en:

```js
requestAnimationFrame()
```

Separar conceptualmente:

```text
Input
↓
Update
↓
Collision
↓
Render
```

El render debe dibujar:

1. fondo
2. elementos del mundo
3. base
4. enemigos
5. proyectiles
6. fragmentos
7. jugador
8. efectos

Utilizar `deltaTime` para que la velocidad no dependa del número de FPS.

---

# EFECTOS VISUALES

Mantenerlos simples.

Añadir progresivamente:

* partículas al morir
* pequeño flash al recibir daño
* partículas al recoger fragmentos
* efecto de impacto
* pequeño screen shake
* indicadores de daño
* animación de spawn
* animación de muerte

No implementar estos efectos hasta que el juego base funcione.

---

# UI

La interfaz debe estar hecha con HTML/CSS.

NO dibujar la UI principal dentro del Canvas si puede realizarse con HTML.

La UI puede incluir:

```text
┌──────────────────────────────────────────┐
│ LEVEL 12             BASE ████████░░     │
│                                          │
│              GAME CANVAS                 │
│                                          │
│                                          │
│              ● PLAYER                    │
│                                          │
│                                          │
├──────────────────────────────────────────┤
│ Fragments: 124       Coins: 82           │
│ HP: █████████░                         │
└──────────────────────────────────────────┘
```

La UI debe ser responsive.

Separar:

```text
Game Canvas
HUD
Menus
Inventory
Shop
Upgrade screen
```

---

# ARQUITECTURA

No quiero un único archivo gigantesco.

Crear una estructura similar a:

```text
/
├── index.html
├── css/
│   ├── main.css
│   ├── hud.css
│   ├── menus.css
│   └── components.css
│
├── js/
│   ├── main.js
│   ├── game/
│   │   ├── Game.js
│   │   ├── GameState.js
│   │   ├── Camera.js
│   │   └── GameLoop.js
│   │
│   ├── entities/
│   │   ├── Entity.js
│   │   ├── Player.js
│   │   ├── Enemy.js
│   │   ├── Boss.js
│   │   ├── Base.js
│   │   ├── Projectile.js
│   │   └── Fragment.js
│   │
│   ├── systems/
│   │   ├── Input.js
│   │   ├── CollisionSystem.js
│   │   ├── SpawnSystem.js
│   │   ├── WaveManager.js
│   │   ├── LevelManager.js
│   │   └── UpgradeSystem.js
│   │
│   ├── rendering/
│   │   ├── Renderer.js
│   │   └── ShapeRenderer.js
│   │
│   ├── data/
│   │   ├── enemies.js
│   │   ├── levels.js
│   │   └── upgrades.js
│   │
│   └── utils/
│       ├── math.js
│       └── random.js
│
└── assets/
```

Puedes modificar esta estructura si encuentras una arquitectura mejor, pero mantén siempre responsabilidades separadas.

---

# REGLAS IMPORTANTES DE DESARROLLO

## 1. NO construir todo de una vez

Desarrollar el juego por fases.

Cada fase debe producir una versión funcional.

## 2. No añadir sistemas adelantados

Si estamos trabajando en movimiento, no implementar crafting, bosses, inventario y upgrades simultáneamente.

## 3. No sobreingeniería

Si un sistema puede resolverse con 50 líneas sencillas, no crear 10 clases para hacerlo.

## 4. Datos separados de lógica

Las estadísticas de enemigos, niveles y upgrades deben estar en archivos de configuración.

## 5. Canvas solamente para el juego

El Canvas contiene:

* mundo
* jugador
* enemigos
* proyectiles
* partículas
* fragmentos

HTML/CSS contiene:

* HUD
* botones
* menús
* inventario
* tiendas
* upgrades
* pantallas

## 6. Código moderno

Utilizar:

* ES Modules
* `const` / `let`
* clases cuando aporten valor
* funciones pequeñas
* destructuring cuando mejore la legibilidad
* `requestAnimationFrame`
* `performance.now()` cuando sea necesario
* `devicePixelRatio` para renderizado nítido

No utilizar patrones antiguos innecesariamente.

---

# ORDEN OBLIGATORIO DE IMPLEMENTACIÓN

Quiero que desarrolles el proyecto siguiendo exactamente estas fases.

## FASE 1 — Canvas y estructura

Crear:

* HTML
* CSS
* Canvas
* Game Loop
* resize correcto
* devicePixelRatio
* estructura inicial de archivos

Resultado:

Una pantalla vacía con un Canvas funcionando correctamente.

---

## FASE 2 — Jugador

Añadir:

* círculo
* posición
* WASD
* movimiento con deltaTime
* límites básicos
* cámara sencilla

Resultado:

Puedo mover el círculo por el mundo.

---

## FASE 3 — Mouse y disparo

Añadir:

* posición del mouse
* dirección de apuntado
* click izquierdo
* proyectiles
* velocidad
* colisiones básicas

Resultado:

Puedo moverme y disparar hacia donde está el cursor.

---

## FASE 4 — Base

Añadir:

* base en el centro
* vida
* barra de vida HTML
* daño
* condición de derrota

Resultado:

Existe algo que debo defender.

---

## FASE 5 — Primer enemigo

Crear únicamente el cuadrado.

Debe:

* aparecer fuera de pantalla
* dirigirse hacia la base
* tener vida
* recibir proyectiles
* morir

Resultado:

Jugador vs cuadrados.

---

## FASE 6 — Oleadas

Añadir:

* SpawnManager
* oleadas
* dificultad progresiva
* niveles
* aumento de cantidad

Resultado:

Juego básico de supervivencia.

---

## FASE 7 — Colisiones y daño

Mejorar:

* colisiones jugador/enemigo
* daño a base
* daño al jugador si corresponde
* cooldown de contacto
* invulnerabilidad temporal

---

## FASE 8 — Fragmentos

Añadir:

* fragmentos geométricos
* drop al morir
* recolección
* contador
* animaciones simples

---

## FASE 9 — Economía

Añadir:

* Coins
* venta de fragmentos
* UI
* primera tienda sencilla

---

## FASE 10 — Sistema de formas

Implementar el sistema genérico de:

* polígonos
* estrellas

Después añadir:

* cuadrado
* triángulo
* rombo
* pentágono
* hexágono
* estrellas de 3-10 puntas

---

## FASE 11 — Progresión de enemigos

Implementar el sistema de desbloqueo.

Los primeros niveles solamente utilizan cuadrados.

Después:

```text
Square
↓
Square + Triangle
↓
Square + Triangle + Diamond
↓
...
```

No eliminar los enemigos anteriores salvo que la configuración de la etapa indique lo contrario.

---

## FASE 12 — Enemigos ranged

Añadir:

* enemigos capaces de disparar
* proyectiles enemigos
* cooldown
* dirección hacia el jugador/base
* colisiones

---

## FASE 13 — Bosses

Implementar:

* sistema genérico de boss
* escala
* vida
* barra de boss
* recompensa
* boss por cada nueva forma

---

## FASE 14 — Upgrades

Añadir:

* upgrades pasivas
* estadísticas
* compra
* aplicación de modificadores

---

## FASE 15 — Habilidades activas

Crear el sistema de habilidades activas.

Implementar inicialmente solamente 1 habilidad sencilla para probar la arquitectura.

---

## FASE 16 — Polish

Finalmente añadir:

* partículas
* efectos de impacto
* animaciones
* screen shake
* sonidos si posteriormente se decide incorporarlos
* mejoras visuales
* balance
* feedback de daño
* pantallas de transición
* pantalla de game over
* pantalla de victoria

---

# METODOLOGÍA DE TRABAJO CONMIGO

No quiero que generes todo el proyecto de una sola vez.

Trabajaremos fase por fase.

Cuando te indique:

> "Comenzamos Fase 1"

debes implementar únicamente la Fase 1.

Después de terminar:

1. Explica brevemente qué se ha creado.
2. Indica los archivos creados/modificados.
3. Proporciona el código completo de los archivos necesarios.
4. Explica cómo ejecutar y probar esa fase.
5. Indica qué debería observar si funciona correctamente.
6. Espera a que confirme que funciona antes de continuar.

Cuando diga:

> "Continúa"

pasamos a la siguiente fase.

Si durante una fase detectamos un problema, NO avances de fase hasta solucionarlo.

---

# REGLA FUNDAMENTAL

El objetivo no es crear una demo enorme rápidamente.

El objetivo es construir una base sólida y sencilla sobre la que podamos ir agregando sistemas.

Prioriza siempre:

**jugabilidad → estabilidad → arquitectura → contenido → polish**

No agregues funcionalidades que no haya solicitado todavía.

Cuando existan varias formas de implementar algo, elige primero la solución más sencilla, moderna y mantenible.
