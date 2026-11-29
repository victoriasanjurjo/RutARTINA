---
name: postels-law
description: Applies Postel's Law (Robustness Principle) when designing forms, inputs, search, APIs, and responsive layouts. Use when handling varied user input formats, forgiving validation, or adapting interfaces across devices.
---

# Postel's Law (Ley de Postel / Principio de Robustez)

## Principio Fundamental
> **Sé conservador en lo que envías y liberal en lo que aceptas.**

Las interfaces deben aceptar la variabilidad natural del comportamiento humano (espacios extra, distintos formatos de fecha o teléfono, mayúsculas/minúsculas) y responder siempre con salidas limpias, predecibles y consistentes.

---

## Cuándo Aplicar esta Skill
- Al diseñar campos de formulario (teléfonos, tarjetas, fechas, códigos, URLs, búsquedas).
- Al implementar validaciones, mensajes de error y normalización de datos en frontend/backend.
- Al construir diseños responsivos que deben adaptarse a distintos tamaños de pantalla y métodos de entrada.

---

## Reglas de Diseño y Aplicación

### 1. Aceptar Múltiples Formatos de Entrada
- Permite que el usuario escriba números de teléfono, tarjetas o códigos con o sin espacios, guiones o paréntesis; normaliza el valor internamente.
- Haz las búsquedas tolerantes a mayúsculas, tildes y errores tipográficos menores.

### 2. Validar con Tolerancia y Claridad
- No rechaces una entrada por detalles cosméticos (espacios al inicio/final, prefijo `https://` faltante en una URL).
- Cuando falte un dato obligatorio o sea realmente inválido, explica exactamente cómo corregirlo en lenguaje humano.

### 3. Salidas Claras, Consistentes y Predecibles
- Aunque aceptes entradas flexibles, muestra y almacena los resultados en un formato limpio, uniforme y confiable.

---

## Checklist Rápido de Auditoría
- [ ] ¿Los formularios aceptan variaciones razonables (espacios, guiones, mayúsculas) sin arrojar error?
- [ ] ¿El sistema limpia y normaliza automáticamente los datos antes de validarlos?
- [ ] ¿El buscador tolera tildes o variaciones menores de escritura?
- [ ] ¿La interfaz ofrece mensajes y formatos de salida consistentes en todos los dispositivos?
