import { Component, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  /** Lo que se muestra en lugar de la parte que falló */
  alternativa: ReactNode;
}

/**
 * Si algo de adentro falla, muestra la alternativa y el resto de la web sigue andando. Sin
 * esto, React borra la página entera: pasaba cuando el navegador no podía dibujar el mapa.
 */
export class Limite extends Component<Props, { fallo: boolean }> {
  state = { fallo: false };

  static getDerivedStateFromError() {
    return { fallo: true };
  }

  render() {
    return this.state.fallo ? this.props.alternativa : this.props.children;
  }
}
