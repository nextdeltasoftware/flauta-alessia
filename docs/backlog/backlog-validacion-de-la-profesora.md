---
titulo: Validación de la profesora con código (confirmar o enmendar digitaciones)
estado: backlog
creada: 2026-12-09 14:57
creada_por: tommy
---

# Validación de la profesora con código

Idea del Jefe de Proyecto del 09/12/2026: una forma fácil de que la profesora **ratifique o enmiende** una
digitación (o lo que está pendiente de enmienda, el sello «⚠ A confirmar con la profe»): tocar la nota,
escribir lo que corresponda y, **con un código, queda validado; sin el código, lo que escriba no cuenta**. Él
apunta que quizá mejor al revés: **primero el código**, para que no se escriba nada en balde.

## Propuesta de partida (sin decidir)

- **Código primero, luego escribir**: la pantalla pide el código antes de abrir el editor.
- **Sólo vale si lo comprueba el servidor.** Un código comparado en el navegador lo salta cualquiera que
  lea el código de la web. Hay que comprobarlo en `firestore.rules` (o un servidor mínimo); hoy las reglas
  sólo limitan la forma de lo que se guarda y no hay contraseñas por decisión del 08/12/2026, así que esto
  es una decisión nueva.
- **Qué se guarda**: la enmienda, quién la validó, cuándo y a qué nota/digitación afecta, y el sello pasa de
  «a confirmar» a «confirmada» con su fecha. Dónde viven esos datos (por perfil, o comunes a todas) está por
  decidir: las digitaciones son de la tabla, no de un perfil.

## Preguntas abiertas (del Jefe de Proyecto)

- ¿Quién es «la profesora» (una persona, varias) y cómo se le da el código? ¿Se puede cambiar?
- ¿Qué se corrige exactamente: las llaves de una digitación, una nota escrita, ambas?
- ¿La enmienda cambia el dibujo para todos los perfiles, o queda como nota de la profesora?
- ¿Qué pasa con una enmienda sin código: se descarta, o se guarda como sugerencia sin validar?

Esfuerzo recomendado para diseñarlo: Alto, en sesión nueva (decisión de seguridad y de producto).
