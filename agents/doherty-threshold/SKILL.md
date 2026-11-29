---
name: doherty-threshold
description: Applies the Doherty Threshold when designing interactive flows, perceived performance, loading states, optimistic UI, and real-time feedback. Use when latency exceeds 400ms, during async operations, or when interfaces feel sluggish.
---

# Doherty Threshold (Umbral de Doherty)

## Principio Fundamental
> **La productividad y el engagement aumentan drásticamente cuando la computadora y el usuario interactúan a un ritmo inferior a 400 ms, sin que ninguno tenga que esperar al otro.**

Por debajo de ~400 ms, la interacción se siente instantánea y continua. Cuando una operación tarda más, la interfaz debe mantener la sensación de respuesta inmediata mediante feedback visual o carga progresiva.

---

## Cuándo Aplicar esta Skill
- Al implementar búsquedas en vivo, filtros, guardado automático, transiciones y microinteracciones.
- Al diseñar estados de carga para peticiones de red, procesamiento de archivos o consultas pesadas.
- Al auditar aplicaciones que se sienten lentas aunque su tiempo total de respuesta sea aceptable.

---

## Reglas de Diseño y Aplicación

### 1. Respuesta Visual Inmediata (< 100–400 ms)
- Proporciona confirmación visual instantánea al hacer clic o tocar (estado `active`, ripple, cambio de estado optimista) antes de que termine el backend.
- Usa **Optimistic UI** en acciones de bajo riesgo (likes, marcar tareas, reordenar ítems) y revierte con aviso claro solo si falla.

### 2. Gestionar Esperas Mayores a 400 ms
- **400 ms – 2 s:** Usa *skeleton screens* o indicadores sutiles en el área afectada en lugar de bloquear toda la pantalla.
- **> 2–3 s:** Muestra barras de progreso determinadas (porcentaje o pasos) y mensajes informativos de estado para reducir la ansiedad de espera.

### 3. Rendimiento Percibido y Carga Progresiva
- Renderiza primero el contenido crítico (*above the fold*) y carga elementos secundarios en segundo plano.
- Evita spinners genéricos sin contexto durante esperas prolongadas.

---

## Checklist Rápido de Auditoría
- [ ] ¿Cada acción del usuario recibe feedback visual en menos de 400 ms?
- [ ] ¿Se utilizan skeleton screens o UI optimista en operaciones asíncronas frecuentes?
- [ ] ¿Las esperas largas muestran progreso real o etapas claras en lugar de pantallas congeladas?
- [ ] ¿Las animaciones de transición son rápidas (150–300 ms) y no bloquean la interacción?
