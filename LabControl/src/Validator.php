<?php
/** Validación de formularios en el servidor. Junta todos los errores antes de fallar. */
final class Validator
{
    private array $errores = [];

    public function __construct(private array $datos) {}

    private function valor(string $campo): string
    {
        $v = $this->datos[$campo] ?? '';
        if (!is_scalar($v)) {
            return '';
        }
        return trim(preg_replace('/\s+/u', ' ', (string) $v) ?? '');
    }

    public function texto(string $campo, int $min, int $max, ?string $regex = null, string $ayuda = ''): string
    {
        $v = $this->valor($campo);
        $largo = mb_strlen($v);
        if ($v === '') {
            $this->error($campo, 'Este campo es obligatorio.');
        } elseif ($largo < $min || $largo > $max) {
            $this->error($campo, "Debe tener entre $min y $max caracteres.");
        } elseif ($regex !== null && !preg_match($regex, $v)) {
            $this->error($campo, $ayuda ?: 'Formato no válido.');
        }
        return $v;
    }

    public function codigo(string $campo, string $regex, string $ayuda): string
    {
        $this->datos[$campo] = mb_strtoupper($this->valor($campo));
        return $this->texto($campo, 1, 40, $regex, $ayuda);
    }

    public function matricula(string $campo): string
    {
        return $this->codigo($campo, '/^[A-Z0-9]{4,15}$/', 'Usa de 4 a 15 letras o números, sin espacios.');
    }

    public function persona(string $campo): string
    {
        return $this->texto($campo, 3, 100, '/^[\p{L} .\'-]+$/u', 'Solo letras, espacios, puntos y guiones.');
    }

    public function entero(string $campo, int $min, int $max): int
    {
        $v = filter_var($this->valor($campo), FILTER_VALIDATE_INT, ['options' => ['min_range' => $min, 'max_range' => $max]]);
        if ($v === false) {
            $this->error($campo, "Escribe un número entero entre $min y $max.");
            return 0;
        }
        return $v;
    }

    public function opcion(string $campo, array $permitidas): string
    {
        $v = $this->valor($campo);
        if (!in_array($v, $permitidas, true)) {
            $this->error($campo, 'Selecciona una opción de la lista.');
        }
        return $v;
    }

    public function error(string $campo, string $mensaje): void
    {
        $this->errores[$campo] ??= $mensaje;
    }

    public function comprobar(): void
    {
        if ($this->errores) {
            $detalle = implode(' ', array_map(fn($c, $m) => "$c: $m", array_keys($this->errores), $this->errores));
            throw new ApiError("Revisa los datos. $detalle", 422, $this->errores);
        }
    }
}
