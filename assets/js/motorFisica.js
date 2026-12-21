"use strict";

/* =========================================================
   MOTOR DE FÍSICA
   Plataforma Laboratorio Virtual de Física
   Versión 2.0
   ========================================================= */

class MotorFisica {

    constructor() {

        // Frecuencia objetivo
        this.fps = 60;

        // Tiempo transcurrido entre cuadros
        this.deltaTime = 0;

        // Tiempo registrado en el cuadro anterior
        this.ultimoTiempo = 0;

        // Estado del motor
        this.ejecutando = false;

        // Lista de objetos físicos
        this.objetos = [];

    }

    iniciar() {

        if (this.ejecutando) {
            return;
        }

        this.ejecutando = true;
        this.ultimoTiempo = performance.now();

        requestAnimationFrame(
            this.actualizar.bind(this)
        );

    }

    actualizar(tiempoActual) {

        if (!this.ejecutando) {
            return;
        }

        this.deltaTime =
            (tiempoActual - this.ultimoTiempo) / 1000;

        this.ultimoTiempo = tiempoActual;

        requestAnimationFrame(
            this.actualizar.bind(this)
        );

    }

    detener() {

        this.ejecutando = false;

    }

}
console.log("Motor de Física 2.0 cargado correctamente");

class CuerpoFisico {

    
constructor() {

    this.x = 0;
    this.y = 0;
    this.velocidadX = 0;
    this.velocidadY = 0;
    this.aceleracionX = 0;
    this.aceleracionY = 0;
    this.masa = 1;
    this.fuerzaX = 0;
    this.fuerzaY = 0;
}

aplicarFuerza(fuerzaX, fuerzaY, deltaTime) {

    this.fuerzaX = fuerzaX;
    this.fuerzaY = fuerzaY;

    this.aceleracionX = this.fuerzaX / this.masa;
    this.aceleracionY = this.fuerzaY / this.masa;

    this.velocidadX += this.aceleracionX * deltaTime;
    this.velocidadY += this.aceleracionY * deltaTime;

    this.x += this.velocidadX * deltaTime;
    this.y += this.velocidadY * deltaTime;

}

}

