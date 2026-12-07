---
description: Crea un worktree aislado en .trees/ y ejecuta ahí el requerimiento
argument-hint: <requerimiento a implementar>
---

Requerimiento: $ARGUMENTS

Si el requerimiento está vacío, pídelo y no hagas nada más.

1. Deriva un nombre corto en kebab-case (2-4 palabras, minúsculas, sin acentos) que describa el requerimiento. Si `.trees/<nombre>` o la rama `<nombre>` ya existen, añade un sufijo numérico.
2. Crea el worktree desde la rama actual con `git worktree add .trees/<nombre>` (git crea la rama `<nombre>`). Si `.trees/` no está en `.gitignore`, añádelo.
3. Lanza un subagente (Agent, `general-purpose`, en segundo plano) para ejecutar el requerimiento. Su prompt debe incluir el requerimiento completo, el contexto relevante de CLAUDE.md y estas reglas: trabajar únicamente dentro de la ruta absoluta de `.trees/<nombre>`, no leer ni modificar el árbol principal, hacer commits en la rama del worktree y no fusionarla ni borrarla.
4. Responde solo con el nombre elegido, la ruta del worktree y la rama. Cuando el subagente termine, resume qué hizo y deja la fusión o el borrado del worktree a decisión del usuario.
