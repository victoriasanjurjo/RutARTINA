---
name: teslers-law
description: Applies Tesler's Law (Law of Conservation of Complexity) when balancing user simplicity against system responsibility. Use when deciding whether complexity should be absorbed by code/automation or exposed to the user.
---

# Tesler's Law (Ley de Tesler / Conservación de la Complejidad)

## Principio Fundamental
> **Todo sistema tiene una cantidad inherente de complejidad que no puede eliminarse; solo puede trasladarse entre el sistema (diseño/ingeniería) y el usuario.**

Si un proceso es complejo por naturaleza, el equipo debe absorber la mayor parte posible de esa complejidad mediante automatización y valores inteligentes, en lugar de transferírsela al usuario en forma de pasos manuales.

---

## Cuándo Aplicar esta Skill
- Al diseñar flujos de configuración, importación de datos, pagos, permisos o validaciones.
- Al evaluar si pedir un dato al usuario o inferirlo/automatizarlo desde el sistema.
- Al equilibrar simplicidad de uso sin mutilar capacidades necesarias en herramientas profesionales.

---

## Reglas de Diseño y Aplicación

### 1. Absorber Complejidad en el Sistema
- Autocompleta datos inferibles (ciudad/país por código postal, tipo de tarjeta por BIN, formato de entrada tolerante).
- Proporciona configuraciones predeterminadas sensatas para evitar que el usuario deba entender parámetros internos antes de empezar.

### 2. No Simplificar por Debajo de la Complejidad Real
- Si una tarea exige decisiones de negocio reales (ej. reglas fiscales o permisos avanzados), no las ocultes hasta romper el control; preséntalas con claridad y asistentes guiados.

### 3. Automatizar lo Repetitivo
- Sustituye configuraciones manuales repetitivas por detección automática, plantillas o acciones por lotes.

---

## Checklist Rápido de Auditoría
- [ ] ¿Se le está pidiendo al usuario información que el sistema podría calcular o inferir automáticamente?
- [ ] ¿Existen valores predeterminados inteligentes para reducir decisiones iniciales?
- [ ] ¿Se mantuvo el control necesario en tareas inherentemente complejas sin volverlas crípticas?
- [ ] ¿El esfuerzo de ingeniería está absorbiendo la fricción técnica en lugar del usuario?
