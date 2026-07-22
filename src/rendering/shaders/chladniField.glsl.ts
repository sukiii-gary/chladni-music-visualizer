import { MODE_GLSL_CONSTANTS } from "../../physics/circularPlateModes";

export const chladniFieldGLSL = `
${MODE_GLSL_CONSTANTS}

uniform float uAmplitudes[MODE_COUNT];

void evaluateField(vec2 p, out float field, out vec2 gradient) {
  float radius = max(length(p), 0.0008);
  float theta = atan(p.y, p.x);
  vec2 radialDirection = p / radius;
  vec2 tangentDirection = vec2(-radialDirection.y, radialDirection.x);
  float envelope = max(0.02, 1.0 - radius * radius);
  float envelopeDerivative = -2.0 * radius;
  field = 0.0;
  gradient = vec2(0.0);

  for (int index = 0; index < MODE_COUNT; index++) {
    float amplitude = uAmplitudes[index];
    float m = MODE_M[index];
    float radialArgument = MODE_K[index] * radius + MODE_RP[index];
    float radial = sin(radialArgument);
    float radialDerivative = MODE_K[index] * cos(radialArgument);
    float angularArgument = m * theta + MODE_AP[index];
    float angular = cos(angularArgument);
    float angularDerivative = -m * sin(angularArgument);
    float dRadius = (radialDerivative * envelope + radial * envelopeDerivative) * angular;
    float dTheta = radial * envelope * angularDerivative;
    field += amplitude * radial * angular * envelope;
    gradient += amplitude * (dRadius * radialDirection + (dTheta / radius) * tangentDirection);
  }
}
`;

