/**
 * Base class for objects that dispatches events.
 */
declare class EventTarget {
    private _listeners;
    /**
     * Add an event listener
     * @return The self object, for chainability.
     */
    addEventListener(type: string, listener: Function): EventTarget;
    /**
     * Check if an event listener is added
     */
    hasEventListener(type: string, listener: Function): boolean;
    /**
     * Check if any event listener of the given type is added
     */
    hasAnyEventListener(type: string): boolean;
    /**
     * Remove an event listener
     * @return The self object, for chainability.
     */
    removeEventListener(type: string, listener: Function): EventTarget;
    /**
     * Emit an event.
     * @return The self object, for chainability.
     */
    dispatchEvent(event: any): EventTarget;
}

/**
 * A Quaternion describes a rotation in 3D space. The Quaternion is mathematically defined as Q = x*i + y*j + z*k + w, where (i,j,k) are imaginary basis vectors. (x,y,z) can be seen as a vector related to the axis of rotation, while the real multiplier, w, is related to the amount of rotation.
 * @param x Multiplier of the imaginary basis vector i.
 * @param y Multiplier of the imaginary basis vector j.
 * @param z Multiplier of the imaginary basis vector k.
 * @param w Multiplier of the real part.
 * @see http://en.wikipedia.org/wiki/Quaternion
 */
declare class Quaternion {
    x: number;
    y: number;
    z: number;
    w: number;
    constructor(x?: number, y?: number, z?: number, w?: number);
    /**
     * Set the value of the quaternion.
     */
    set(x: number, y: number, z: number, w: number): Quaternion;
    /**
     * Convert to a readable format
     * @return "x,y,z,w"
     */
    toString(): string;
    /**
     * Convert to an Array
     * @return [x, y, z, w]
     */
    toArray(): [number, number, number, number];
    /**
     * Set the quaternion components given an axis and an angle in radians.
     */
    setFromAxisAngle(vector: Vec3, angle: number): Quaternion;
    /**
     * Converts the quaternion to [ axis, angle ] representation.
     * @param targetAxis A vector object to reuse for storing the axis.
     * @return An array, first element is the axis and the second is the angle in radians.
     */
    toAxisAngle(targetAxis?: Vec3): [Vec3, number];
    /**
     * Set the quaternion value given two vectors. The resulting rotation will be the needed rotation to rotate u to v.
     */
    setFromVectors(u: Vec3, v: Vec3): Quaternion;
    /**
     * Multiply the quaternion with an other quaternion.
     */
    mult(quat: Quaternion, target?: Quaternion): Quaternion;
    /**
     * Get the inverse quaternion rotation.
     */
    inverse(target?: Quaternion): Quaternion;
    /**
     * Get the quaternion conjugate
     */
    conjugate(target?: Quaternion): Quaternion;
    /**
     * Normalize the quaternion. Note that this changes the values of the quaternion.
     */
    normalize(): Quaternion;
    /**
     * Approximation of quaternion normalization. Works best when quat is already almost-normalized.
     * @author unphased, https://github.com/unphased
     */
    normalizeFast(): Quaternion;
    /**
     * Multiply the quaternion by a vector
     */
    vmult(v: Vec3, target?: Vec3): Vec3;
    /**
     * Copies value of source to this quaternion.
     * @return this
     */
    copy(quat: Quaternion): Quaternion;
    /**
     * Convert the quaternion to euler angle representation. Order: YZX, as this page describes: https://www.euclideanspace.com/maths/standards/index.htm
     * @param order Three-character string, defaults to "YZX"
     */
    toEuler(target: Vec3, order?: string): void;
    /**
     * Set the quaternion components given Euler angle representation.
     *
     * @param order The order to apply angles: 'XYZ' or 'YXZ' or any other combination.
     *
     * See {@link https://www.mathworks.com/matlabcentral/fileexchange/20696-function-to-convert-between-dcm-euler-angles-quaternions-and-euler-vectors MathWorks} reference
     */
    setFromEuler(x: number, y: number, z: number, order?: string): Quaternion;
    clone(): Quaternion;
    /**
     * Performs a spherical linear interpolation between two quat
     *
     * @param toQuat second operand
     * @param t interpolation amount between the self quaternion and toQuat
     * @param target A quaternion to store the result in. If not provided, a new one will be created.
     * @returns {Quaternion} The "target" object
     */
    slerp(toQuat: Quaternion, t: number, target?: Quaternion): Quaternion;
    /**
     * Rotate an absolute orientation quaternion given an angular velocity and a time step.
     */
    integrate(angularVelocity: Vec3, dt: number, angularFactor: Vec3, target?: Quaternion): Quaternion;
}

/**
 * A 3x3 matrix.
 * Authored by {@link http://github.com/schteppe/ schteppe}
 */
declare class Mat3 {
    /**
     * A vector of length 9, containing all matrix elements.
     */
    elements: number[];
    /**
     * @param elements A vector of length 9, containing all matrix elements.
     */
    constructor(elements?: number[]);
    /**
     * Sets the matrix to identity
     * @todo Should perhaps be renamed to `setIdentity()` to be more clear.
     * @todo Create another function that immediately creates an identity matrix eg. `eye()`
     */
    identity(): void;
    /**
     * Set all elements to zero
     */
    setZero(): void;
    /**
     * Sets the matrix diagonal elements from a Vec3
     */
    setTrace(vector: Vec3): void;
    /**
     * Gets the matrix diagonal elements
     */
    getTrace(target?: Vec3): Vec3;
    /**
     * Matrix-Vector multiplication
     * @param v The vector to multiply with
     * @param target Optional, target to save the result in.
     */
    vmult(v: Vec3, target?: Vec3): Vec3;
    /**
     * Matrix-scalar multiplication
     */
    smult(s: number): void;
    /**
     * Matrix multiplication
     * @param matrix Matrix to multiply with from left side.
     */
    mmult(matrix: Mat3, target?: Mat3): Mat3;
    /**
     * Scale each column of the matrix
     */
    scale(vector: Vec3, target?: Mat3): Mat3;
    /**
     * Solve Ax=b
     * @param b The right hand side
     * @param target Optional. Target vector to save in.
     * @return The solution x
     * @todo should reuse arrays
     */
    solve(b: Vec3, target?: Vec3): Vec3;
    /**
     * Get an element in the matrix by index. Index starts at 0, not 1!!!
     * @param value If provided, the matrix element will be set to this value.
     */
    e(row: number, column: number): number;
    e(row: number, column: number, value: number): void;
    /**
     * Copy another matrix into this matrix object.
     */
    copy(matrix: Mat3): Mat3;
    /**
     * Returns a string representation of the matrix.
     */
    toString(): string;
    /**
     * reverse the matrix
     * @param target Target matrix to save in.
     * @return The solution x
     */
    reverse(target?: Mat3): Mat3;
    /**
     * Set the matrix from a quaterion
     */
    setRotationFromQuaternion(q: Quaternion): Mat3;
    /**
     * Transpose the matrix
     * @param target Optional. Where to store the result.
     * @return The target Mat3, or a new Mat3 if target was omitted.
     */
    transpose(target?: Mat3): Mat3;
}

/**
 * 3-dimensional vector
 * @example
 *     const v = new Vec3(1, 2, 3)
 *     console.log('x=' + v.x) // x=1
 */
declare class Vec3 {
    x: number;
    y: number;
    z: number;
    static ZERO: Vec3;
    static UNIT_X: Vec3;
    static UNIT_Y: Vec3;
    static UNIT_Z: Vec3;
    constructor(x?: number, y?: number, z?: number);
    /**
     * Vector cross product
     * @param target Optional target to save in.
     */
    cross(vector: Vec3, target?: Vec3): Vec3;
    /**
     * Set the vectors' 3 elements
     */
    set(x: number, y: number, z: number): Vec3;
    /**
     * Set all components of the vector to zero.
     */
    setZero(): void;
    /**
     * Vector addition
     */
    vadd(vector: Vec3): Vec3;
    vadd(vector: Vec3, target: Vec3): void;
    /**
     * Vector subtraction
     * @param target Optional target to save in.
     */
    vsub(vector: Vec3): Vec3;
    vsub(vector: Vec3, target: Vec3): void;
    /**
     * Get the cross product matrix a_cross from a vector, such that a x b = a_cross * b = c
     *
     * See {@link https://www8.cs.umu.se/kurser/TDBD24/VT06/lectures/Lecture6.pdf Umeå University Lecture}
     */
    crossmat(): Mat3;
    /**
     * Normalize the vector. Note that this changes the values in the vector.
  
     * @return Returns the norm of the vector
     */
    normalize(): number;
    /**
     * Get the version of this vector that is of length 1.
     * @param target Optional target to save in
     * @return Returns the unit vector
     */
    unit(target?: Vec3): Vec3;
    /**
     * Get the length of the vector
     */
    length(): number;
    /**
     * Get the squared length of the vector.
     */
    lengthSquared(): number;
    /**
     * Get distance from this point to another point
     */
    distanceTo(p: Vec3): number;
    /**
     * Get squared distance from this point to another point
     */
    distanceSquared(p: Vec3): number;
    /**
     * Multiply all the components of the vector with a scalar.
     * @param target The vector to save the result in.
     */
    scale(scalar: number, target?: Vec3): Vec3;
    /**
     * Multiply the vector with an other vector, component-wise.
     * @param target The vector to save the result in.
     */
    vmul(vector: Vec3, target?: Vec3): Vec3;
    /**
     * Scale a vector and add it to this vector. Save the result in "target". (target = this + vector * scalar)
     * @param target The vector to save the result in.
     */
    addScaledVector(scalar: number, vector: Vec3, target?: Vec3): Vec3;
    /**
     * Calculate dot product
     * @param vector
     */
    dot(vector: Vec3): number;
    isZero(): boolean;
    /**
     * Make the vector point in the opposite direction.
     * @param target Optional target to save in
     */
    negate(target?: Vec3): Vec3;
    /**
     * Compute two artificial tangents to the vector
     * @param t1 Vector object to save the first tangent in
     * @param t2 Vector object to save the second tangent in
     */
    tangents(t1: Vec3, t2: Vec3): void;
    /**
     * Converts to a more readable format
     */
    toString(): string;
    /**
     * Converts to an array
     */
    toArray(): [number, number, number];
    /**
     * Copies value of source to this vector.
     */
    copy(vector: Vec3): Vec3;
    /**
     * Do a linear interpolation between two vectors
     * @param t A number between 0 and 1. 0 will make this function return u, and 1 will make it return v. Numbers in between will generate a vector in between them.
     */
    lerp(vector: Vec3, t: number, target: Vec3): void;
    /**
     * Check if a vector equals is almost equal to another one.
     */
    almostEquals(vector: Vec3, precision?: number): boolean;
    /**
     * Check if a vector is almost zero
     */
    almostZero(precision?: number): boolean;
    /**
     * Check if the vector is anti-parallel to another vector.
     * @param precision Set to zero for exact comparisons
     */
    isAntiparallelTo(vector: Vec3, precision?: number): boolean;
    /**
     * Clone the vector
     */
    clone(): Vec3;
}

declare type MaterialOptions = ConstructorParameters<typeof Material>[0];
/**
 * Defines a physics material.
 */
declare class Material {
    /**
     * Material name.
     * If options is a string, name will be set to that string.
     * @todo Deprecate this
     */
    name: string;
    /** Material id. */
    id: number;
    /**
     * Friction for this material.
     * If non-negative, it will be used instead of the friction given by ContactMaterials. If there's no matching ContactMaterial, the value from `defaultContactMaterial` in the World will be used.
     */
    friction: number;
    /**
     * Restitution for this material.
     * If non-negative, it will be used instead of the restitution given by ContactMaterials. If there's no matching ContactMaterial, the value from `defaultContactMaterial` in the World will be used.
     */
    restitution: number;
    static idCounter: number;
    constructor(options?: {
        /**
         * Friction for this material.
         * If non-negative, it will be used instead of the friction given by ContactMaterials. If there's no matching ContactMaterial, the value from `defaultContactMaterial` in the World will be used.
         */
        friction?: number;
        /**
         * Restitution for this material.
         * If non-negative, it will be used instead of the restitution given by ContactMaterials. If there's no matching ContactMaterial, the value from `defaultContactMaterial` in the World will be used.
         */
        restitution?: number;
    } | string);
}

/**
 * The available shape types.
 */
declare const SHAPE_TYPES: {
    /** SPHERE */
    readonly SPHERE: 1;
    /** PLANE */
    readonly PLANE: 2;
    /** BOX */
    readonly BOX: 4;
    /** COMPOUND */
    readonly COMPOUND: 8;
    /** CONVEXPOLYHEDRON */
    readonly CONVEXPOLYHEDRON: 16;
    /** HEIGHTFIELD */
    readonly HEIGHTFIELD: 32;
    /** PARTICLE */
    readonly PARTICLE: 64;
    /** CYLINDER */
    readonly CYLINDER: 128;
    /** TRIMESH */
    readonly TRIMESH: 256;
};
/**
 * ShapeType
 */
declare type ShapeType = typeof SHAPE_TYPES[keyof typeof SHAPE_TYPES];
declare type ShapeOptions = ConstructorParameters<typeof Shape>[0];
/**
 * Base class for shapes
 */
declare class Shape {
    /**
     * Identifier of the Shape.
     */
    id: number;
    /**
     * The type of this shape. Must be set to an int > 0 by subclasses.
     */
    type: ShapeType | 0;
    /**
     * The local bounding sphere radius of this shape.
     */
    boundingSphereRadius: number;
    /**
     * Whether to produce contact forces when in contact with other bodies. Note that contacts will be generated, but they will be disabled.
     * @default true
     */
    collisionResponse: boolean;
    /**
     * @default 1
     */
    collisionFilterGroup: number;
    /**
     * @default -1
     */
    collisionFilterMask: number;
    /**
     * Optional material of the shape that regulates contact properties.
     */
    material: Material | null;
    /**
     * The body to which the shape is added to.
     */
    body: Body | null;
    static idCounter: number;
    /**
     * All the Shape types.
     */
    static types: {
        /** SPHERE */
        readonly SPHERE: 1;
        /** PLANE */
        readonly PLANE: 2;
        /** BOX */
        readonly BOX: 4;
        /** COMPOUND */
        readonly COMPOUND: 8;
        /** CONVEXPOLYHEDRON */
        readonly CONVEXPOLYHEDRON: 16;
        /** HEIGHTFIELD */
        readonly HEIGHTFIELD: 32;
        /** PARTICLE */
        readonly PARTICLE: 64;
        /** CYLINDER */
        readonly CYLINDER: 128;
        /** TRIMESH */
        readonly TRIMESH: 256;
    };
    constructor(options?: {
        /**
         * The type of this shape.
         */
        type?: ShapeType;
        /**
         * Whether to produce contact forces when in contact with other bodies.
         * @default true
         */
        collisionResponse?: boolean;
        /**
         * @default 1
         */
        collisionFilterGroup?: number;
        /**
         * @default -1
         */
        collisionFilterMask?: number;
        /**
         * Optional material of the shape that regulates contact properties.
         * @default null
         * @todo check this, the material is passed to the body, right?
         */
        material?: Material;
    });
    /**
     * Computes the bounding sphere radius.
     * The result is stored in the property `.boundingSphereRadius`
     */
    updateBoundingSphereRadius(): void;
    /**
     * Get the volume of this shape
     */
    volume(): number;
    /**
     * Calculates the inertia in the local frame for this shape.
     * @see http://en.wikipedia.org/wiki/List_of_moments_of_inertia
     */
    calculateLocalInertia(mass: number, target: Vec3): void;
    /**
     * @todo use abstract for these kind of methods
     */
    calculateWorldAABB(pos: Vec3, quat: Quaternion, min: Vec3, max: Vec3): void;
}

/**
 * Storage for Ray casting data
 */
declare class RaycastResult {
    /**
     * rayFromWorld
     */
    rayFromWorld: Vec3;
    /**
     * rayToWorld
     */
    rayToWorld: Vec3;
    /**
     * hitNormalWorld
     */
    hitNormalWorld: Vec3;
    /**
     * hitPointWorld
     */
    hitPointWorld: Vec3;
    /**
     * hasHit
     */
    hasHit: boolean;
    /**
     * shape
     */
    shape: Shape | null;
    /**
     * body
     */
    body: Body | null;
    /**
     * The index of the hit triangle, if the hit shape was a trimesh
     */
    hitFaceIndex: number;
    /**
     * Distance to the hit. Will be set to -1 if there was no hit
     */
    distance: number;
    /**
     * If the ray should stop traversing the bodies
     */
    shouldStop: boolean;
    constructor();
    /**
     * Reset all result data.
     */
    reset(): void;
    /**
     * abort
     */
    abort(): void;
    /**
     * Set result data.
     */
    set(rayFromWorld: Vec3, rayToWorld: Vec3, hitNormalWorld: Vec3, hitPointWorld: Vec3, shape: Shape, body: Body, distance: number): void;
}

/**
 * Spherical shape
 * @example
 *     const radius = 1
 *     const sphereShape = new CANNON.Sphere(radius)
 *     const sphereBody = new CANNON.Body({ mass: 1, shape: sphereShape })
 *     world.addBody(sphereBody)
 */
declare class Sphere extends Shape {
    /**
     * The radius of the sphere.
     */
    radius: number;
    /**
     *
     * @param radius The radius of the sphere, a non-negative number.
     */
    constructor(radius: number);
    /** calculateLocalInertia */
    calculateLocalInertia(mass: number, target?: Vec3): Vec3;
    /** volume */
    volume(): number;
    updateBoundingSphereRadius(): void;
    calculateWorldAABB(pos: Vec3, quat: Quaternion, min: Vec3, max: Vec3): void;
}

/** ConvexPolyhedronContactPoint */
declare type ConvexPolyhedronContactPoint = {
    point: Vec3;
    normal: Vec3;
    depth: number;
};
/**
 * A set of polygons describing a convex shape.
 *
 * The shape MUST be convex for the code to work properly. No polygons may be coplanar (contained
 * in the same 3D plane), instead these should be merged into one polygon.
 *
 * @author qiao / https://github.com/qiao (original author, see https://github.com/qiao/three.js/commit/85026f0c769e4000148a67d45a9e9b9c5108836f)
 * @author schteppe / https://github.com/schteppe
 * @see https://www.altdevblogaday.com/2011/05/13/contact-generation-between-3d-convex-meshes/
 *
 * @todo Move the clipping functions to ContactGenerator?
 * @todo Automatically merge coplanar polygons in constructor.
 * @example
 *     const convexShape = new CANNON.ConvexPolyhedron({ vertices, faces })
 *     const convexBody = new CANNON.Body({ mass: 1, shape: convexShape })
 *     world.addBody(convexBody)
 */
declare class ConvexPolyhedron extends Shape {
    /** vertices */
    vertices: Vec3[];
    /**
     * Array of integer arrays, indicating which vertices each face consists of
     */
    faces: number[][];
    /** faceNormals */
    faceNormals: Vec3[];
    /** worldVertices */
    worldVertices: Vec3[];
    /** worldVerticesNeedsUpdate */
    worldVerticesNeedsUpdate: boolean;
    /** worldFaceNormals */
    worldFaceNormals: Vec3[];
    /** worldFaceNormalsNeedsUpdate */
    worldFaceNormalsNeedsUpdate: boolean;
    /**
     * If given, these locally defined, normalized axes are the only ones being checked when doing separating axis check.
     */
    uniqueAxes: Vec3[] | null;
    /** uniqueEdges */
    uniqueEdges: Vec3[];
    /**
     * @param vertices An array of Vec3's
     * @param faces Array of integer arrays, describing which vertices that is included in each face.
     */
    constructor(props?: {
        /** An array of Vec3's */
        vertices?: Vec3[];
        /** Array of integer arrays, describing which vertices that is included in each face. */
        faces?: number[][];
        /** normals */
        normals?: Vec3[];
        /** axes */
        axes?: Vec3[];
        /** boundingSphereRadius */
        boundingSphereRadius?: number;
    });
    /**
     * Computes uniqueEdges
     */
    computeEdges(): void;
    /**
     * Compute the normals of the faces.
     * Will reuse existing Vec3 objects in the `faceNormals` array if they exist.
     */
    computeNormals(): void;
    /**
     * Compute the normal of a face from its vertices
     */
    getFaceNormal(i: number, target: Vec3): void;
    /**
     * Get face normal given 3 vertices
     */
    static computeNormal(va: Vec3, vb: Vec3, vc: Vec3, target: Vec3): void;
    /**
     * @param minDist Clamp distance
     * @param result The an array of contact point objects, see clipFaceAgainstHull
     */
    clipAgainstHull(posA: Vec3, quatA: Quaternion, hullB: ConvexPolyhedron, posB: Vec3, quatB: Quaternion, separatingNormal: Vec3, minDist: number, maxDist: number, result: ConvexPolyhedronContactPoint[]): void;
    /**
     * Find the separating axis between this hull and another
     * @param target The target vector to save the axis in
     * @return Returns false if a separation is found, else true
     */
    findSeparatingAxis(hullB: ConvexPolyhedron, posA: Vec3, quatA: Quaternion, posB: Vec3, quatB: Quaternion, target: Vec3, faceListA?: number[] | null, faceListB?: number[] | null): boolean;
    /**
     * Test separating axis against two hulls. Both hulls are projected onto the axis and the overlap size is returned if there is one.
     * @return The overlap depth, or FALSE if no penetration.
     */
    testSepAxis(axis: Vec3, hullB: ConvexPolyhedron, posA: Vec3, quatA: Quaternion, posB: Vec3, quatB: Quaternion): number | false;
    /**
     * calculateLocalInertia
     */
    calculateLocalInertia(mass: number, target: Vec3): void;
    /**
     * @param face_i Index of the face
     */
    getPlaneConstantOfFace(face_i: number): number;
    /**
     * Clip a face against a hull.
     * @param worldVertsB1 An array of Vec3 with vertices in the world frame.
     * @param minDist Distance clamping
     * @param Array result Array to store resulting contact points in. Will be objects with properties: point, depth, normal. These are represented in world coordinates.
     */
    clipFaceAgainstHull(separatingNormal: Vec3, posA: Vec3, quatA: Quaternion, worldVertsB1: Vec3[], minDist: number, maxDist: number, result: ConvexPolyhedronContactPoint[]): void;
    /**
     * Clip a face in a hull against the back of a plane.
     * @param planeConstant The constant in the mathematical plane equation
     */
    clipFaceAgainstPlane(inVertices: Vec3[], outVertices: Vec3[], planeNormal: Vec3, planeConstant: number): Vec3[];
    /**
     * Updates `.worldVertices` and sets `.worldVerticesNeedsUpdate` to false.
     */
    computeWorldVertices(position: Vec3, quat: Quaternion): void;
    computeLocalAABB(aabbmin: Vec3, aabbmax: Vec3): void;
    /**
     * Updates `worldVertices` and sets `worldVerticesNeedsUpdate` to false.
     */
    computeWorldFaceNormals(quat: Quaternion): void;
    /**
     * updateBoundingSphereRadius
     */
    updateBoundingSphereRadius(): void;
    /**
     * calculateWorldAABB
     */
    calculateWorldAABB(pos: Vec3, quat: Quaternion, min: Vec3, max: Vec3): void;
    /**
     * The convex volume: the tetrahedra from a point inside (the vertices' mean) to each face's triangles (the faces as
     * fans), each counted unsigned, so a face wound the wrong way counts the same. It was the bounding sphere's radius
     * times 4π/3 (not its cube), so a hull's share of a body's mass was wrong.
     */
    volume(): number;
    /**
     * Get an average of all the vertices positions
     */
    getAveragePointLocal(target?: Vec3): Vec3;
    /**
     * Transform all local points. Will change the .vertices
     */
    transformAllPoints(offset: Vec3, quat: Quaternion): void;
    /**
     * Checks whether p is inside the polyhedra. Must be in local coords.
     * The point lies outside of the convex hull of the other points if and only if the direction
     * of all the vectors from it to those other points are on less than one half of a sphere around it.
     * @param p A point given in local coordinates
     */
    pointIsInside(p: Vec3): 1 | -1 | false;
    /**
     * Get max and min dot product of a convex hull at position (pos,quat) projected onto an axis.
     * Results are saved in the array maxmin.
     * @param result result[0] and result[1] will be set to maximum and minimum, respectively.
     */
    static project(shape: ConvexPolyhedron, axis: Vec3, pos: Vec3, quat: Quaternion, result: number[]): void;
}

/**
 * A 3d box shape.
 * @example
 *     const size = 1
 *     const halfExtents = new CANNON.Vec3(size, size, size)
 *     const boxShape = new CANNON.Box(halfExtents)
 *     const boxBody = new CANNON.Body({ mass: 1, shape: boxShape })
 *     world.addBody(boxBody)
 */
declare class Box extends Shape {
    /**
     * The half extents of the box.
     */
    halfExtents: Vec3;
    /**
     * Used by the contact generator to make contacts with other convex polyhedra for example.
     */
    convexPolyhedronRepresentation: ConvexPolyhedron;
    constructor(halfExtents: Vec3);
    /**
     * Updates the local convex polyhedron representation used for some collisions.
     */
    updateConvexPolyhedronRepresentation(): void;
    /**
     * Calculate the inertia of the box.
     */
    calculateLocalInertia(mass: number, target?: Vec3): Vec3;
    static calculateInertia(halfExtents: Vec3, mass: number, target: Vec3): void;
    /**
     * Get the box 6 side normals
     * @param sixTargetVectors An array of 6 vectors, to store the resulting side normals in.
     * @param quat Orientation to apply to the normal vectors. If not provided, the vectors will be in respect to the local frame.
     */
    getSideNormals(sixTargetVectors: Vec3[], quat: Quaternion): Vec3[];
    /**
     * Returns the volume of the box.
     */
    volume(): number;
    /**
     * updateBoundingSphereRadius
     */
    updateBoundingSphereRadius(): void;
    /**
     * forEachWorldCorner
     */
    forEachWorldCorner(pos: Vec3, quat: Quaternion, callback: (x: number, y: number, z: number) => void): void;
    /**
     * calculateWorldAABB
     */
    calculateWorldAABB(pos: Vec3, quat: Quaternion, min: Vec3, max: Vec3): void;
}

/**
 * A plane, facing in the Z direction. The plane has its surface at z=0 and everything below z=0 is assumed to be solid plane. To make the plane face in some other direction than z, you must put it inside a Body and rotate that body. See the demos.
 * @example
 *     const planeShape = new CANNON.Plane()
 *     const planeBody = new CANNON.Body({ mass: 0, shape:  planeShape })
 *     planeBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0) // make it face up
 *     world.addBody(planeBody)
 */
declare class Plane extends Shape {
    /** worldNormal */
    worldNormal: Vec3;
    /** worldNormalNeedsUpdate */
    worldNormalNeedsUpdate: boolean;
    boundingSphereRadius: number;
    constructor();
    /** computeWorldNormal */
    computeWorldNormal(quat: Quaternion): void;
    calculateLocalInertia(mass: number, target?: Vec3): Vec3;
    volume(): number;
    calculateWorldAABB(pos: Vec3, quat: Quaternion, min: Vec3, max: Vec3): void;
    updateBoundingSphereRadius(): void;
}

declare type HeightfieldOptions = ConstructorParameters<typeof Heightfield>[1];
declare type HeightfieldPillar = {
    convex: any;
    offset: any;
};
/**
 * Heightfield shape class. Height data is given as an array. These data points are spread out evenly with a given distance.
 * @todo Should be possible to use along all axes, not just y
 * @todo should be possible to scale along all axes
 * @todo Refactor elementSize to elementSizeX and elementSizeY
 *
 * @example
 *     // Generate some height data (y-values).
 *     const data = []
 *     for (let i = 0; i < 1000; i++) {
 *         const y = 0.5 * Math.cos(0.2 * i)
 *         data.push(y)
 *     }
 *
 *     // Create the heightfield shape
 *     const heightfieldShape = new CANNON.Heightfield(data, {
 *         elementSize: 1 // Distance between the data points in X and Y directions
 *     })
 *     const heightfieldBody = new CANNON.Body({ shape: heightfieldShape })
 *     world.addBody(heightfieldBody)
 */
declare class Heightfield extends Shape {
    /**
     * An array of numbers, or height values, that are spread out along the x axis.
     */
    data: number[][];
    /**
     * Max value of the data points in the data array.
     */
    maxValue: number | null;
    /**
     * Minimum value of the data points in the data array.
     */
    minValue: number | null;
    /**
     * World spacing between the data points in X and Y direction.
     * @todo elementSizeX and Y
     * @default 1
     */
    elementSize: number;
    /**
     * @default true
     */
    cacheEnabled: boolean;
    pillarConvex: ConvexPolyhedron;
    pillarOffset: Vec3;
    private _cachedPillars;
    /**
     * @param data An array of numbers, or height values, that are spread out along the x axis.
     */
    constructor(data: number[][], options?: {
        /**
         * Max value of the data points in the data array.
         * Will be computed automatically if not given.
         */
        maxValue?: number | null;
        /**
         * Minimum value of the data points in the data array.
         * Will be computed automatically if not given.
         */
        minValue?: number | null;
        /**
         * World spacing between the data points in X direction.
         */
        elementSize?: number;
    });
    /**
     * Call whenever you change the data array.
     */
    update(): void;
    /**
     * Update the `minValue` property
     */
    updateMinValue(): void;
    /**
     * Update the `maxValue` property
     */
    updateMaxValue(): void;
    /**
     * Set the height value at an index. Don't forget to update maxValue and minValue after you're done.
     */
    setHeightValueAtIndex(xi: number, yi: number, value: number): void;
    /**
     * Get max/min in a rectangle in the matrix data
     * @param result An array to store the results in.
     * @return The result array, if it was passed in. Minimum will be at position 0 and max at 1.
     */
    getRectMinMax(iMinX: number, iMinY: number, iMaxX: number, iMaxY: number, result?: number[]): void;
    /**
     * Get the index of a local position on the heightfield. The indexes indicate the rectangles, so if your terrain is made of N x N height data points, you will have rectangle indexes ranging from 0 to N-1.
     * @param result Two-element array
     * @param clamp If the position should be clamped to the heightfield edge.
     */
    getIndexOfPosition(x: number, y: number, result: number[], clamp: boolean): boolean;
    getTriangleAt(x: number, y: number, edgeClamp: boolean, a: Vec3, b: Vec3, c: Vec3): boolean;
    getNormalAt(x: number, y: number, edgeClamp: boolean, result: Vec3): void;
    /**
     * Get an AABB of a square in the heightfield
     * @param xi
     * @param yi
     * @param result
     */
    getAabbAtIndex(xi: number, yi: number, { lowerBound, upperBound }: AABB): void;
    /**
     * Get the height in the heightfield at a given position
     */
    getHeightAt(x: number, y: number, edgeClamp: boolean): number;
    getCacheConvexTrianglePillarKey(xi: number, yi: number, getUpperTriangle: boolean): string;
    getCachedConvexTrianglePillar(xi: number, yi: number, getUpperTriangle: boolean): HeightfieldPillar;
    setCachedConvexTrianglePillar(xi: number, yi: number, getUpperTriangle: boolean, convex: ConvexPolyhedron, offset: Vec3): void;
    clearCachedConvexTrianglePillar(xi: number, yi: number, getUpperTriangle: boolean): void;
    /**
     * Get a triangle from the heightfield
     */
    getTriangle(xi: number, yi: number, upper: boolean, a: Vec3, b: Vec3, c: Vec3): void;
    /**
     * Get a triangle in the terrain in the form of a triangular convex shape.
     */
    getConvexTrianglePillar(xi: number, yi: number, getUpperTriangle: boolean): void;
    calculateLocalInertia(mass: number, target?: Vec3): Vec3;
    volume(): number;
    calculateWorldAABB(pos: Vec3, quat: Quaternion, min: Vec3, max: Vec3): void;
    updateBoundingSphereRadius(): void;
    /**
     * Sets the height values from an image. Currently only supported in browser.
     */
    setHeightsFromImage(image: HTMLImageElement, scale: Vec3): void;
}

declare type TransformOptions = ConstructorParameters<typeof Transform>[0];
/**
 * Transformation utilities.
 */
declare class Transform {
    /**
     * position
     */
    position: Vec3;
    /**
     * quaternion
     */
    quaternion: Quaternion;
    constructor(options?: {
        /**
         * position
         */
        position?: Vec3;
        /**
         * quaternion
         */
        quaternion?: Quaternion;
    });
    /**
     * Get a global point in local transform coordinates.
     */
    pointToLocal(worldPoint: Vec3, result?: Vec3): Vec3;
    /**
     * Get a local point in global transform coordinates.
     */
    pointToWorld(localPoint: Vec3, result?: Vec3): Vec3;
    /**
     * vectorToWorldFrame
     */
    vectorToWorldFrame(localVector: Vec3, result?: Vec3): Vec3;
    /**
     * pointToLocalFrame
     */
    static pointToLocalFrame(position: Vec3, quaternion: Quaternion, worldPoint: Vec3, result?: Vec3): Vec3;
    /**
     * pointToWorldFrame
     */
    static pointToWorldFrame(position: Vec3, quaternion: Quaternion, localPoint: Vec3, result?: Vec3): Vec3;
    /**
     * vectorToWorldFrame
     */
    static vectorToWorldFrame(quaternion: Quaternion, localVector: Vec3, result?: Vec3): Vec3;
    /**
     * vectorToLocalFrame
     */
    static vectorToLocalFrame(position: Vec3, quaternion: Quaternion, worldVector: Vec3, result?: Vec3): Vec3;
}

/**
 * OctreeNode
 */
declare class OctreeNode {
    /** The root node */
    root: OctreeNode | null;
    /** Boundary of this node */
    aabb: AABB;
    /** Contained data at the current node level */
    data: number[];
    /** Children to this node */
    children: OctreeNode[];
    constructor(options?: {
        /** The root node */
        root?: Octree | null;
        /** Boundary of this node */
        aabb?: AABB;
    });
    /**
     * reset
     */
    reset(): void;
    /**
     * Insert data into this node
     * @return True if successful, otherwise false
     */
    insert(aabb: AABB, elementData: number, level?: number): boolean;
    /**
     * Create 8 equally sized children nodes and put them in the `children` array.
     */
    subdivide(): void;
    /**
     * Get all data, potentially within an AABB
     * @return The "result" object
     */
    aabbQuery(aabb: AABB, result: number[]): number[];
    /**
     * Get all data, potentially intersected by a ray.
     * @return The "result" object
     */
    rayQuery(ray: Ray, treeTransform: Transform, result: number[]): number[];
    /**
     * removeEmptyNodes
     */
    removeEmptyNodes(): void;
}
/**
 * Octree
 */
declare class Octree extends OctreeNode {
    /**
     * Maximum subdivision depth
     * @default 8
     */
    maxDepth: number;
    /**
     * @param aabb The total AABB of the tree
     */
    constructor(aabb?: AABB, options?: {
        /**
         * Maximum subdivision depth
         * @default 8
         */
        maxDepth?: number;
    });
}

/**
 * Trimesh.
 * @example
 *     // How to make a mesh with a single triangle
 *     const vertices = [
 *         0, 0, 0, // vertex 0
 *         1, 0, 0, // vertex 1
 *         0, 1, 0  // vertex 2
 *     ]
 *     const indices = [
 *         0, 1, 2  // triangle 0
 *     ]
 *     const trimeshShape = new CANNON.Trimesh(vertices, indices)
 */
declare class Trimesh extends Shape {
    /**
     * vertices
     */
    vertices: Float32Array;
    /**
     * Array of integers, indicating which vertices each triangle consists of. The length of this array is thus 3 times the number of triangles.
     */
    indices: Int16Array;
    /**
     * The normals data.
     */
    normals: Float32Array;
    /**
     * The local AABB of the mesh.
     */
    aabb: AABB;
    /**
     * References to vertex pairs, making up all unique edges in the trimesh.
     */
    edges: Int16Array | null;
    /**
     * Local scaling of the mesh. Use .setScale() to set it.
     */
    scale: Vec3;
    /**
     * The indexed triangles. Use .updateTree() to update it.
     */
    tree: Octree;
    constructor(vertices: number[], indices: number[]);
    /**
     * updateTree
     */
    updateTree(): void;
    /**
     * Get triangles in a local AABB from the trimesh.
     * @param result An array of integers, referencing the queried triangles.
     */
    getTrianglesInAABB(aabb: AABB, result: number[]): number[];
    /**
     * setScale
     */
    setScale(scale: Vec3): void;
    /**
     * Compute the normals of the faces. Will save in the `.normals` array.
     */
    updateNormals(): void;
    /**
     * Update the `.edges` property
     */
    updateEdges(): void;
    /**
     * Get an edge vertex
     * @param firstOrSecond 0 or 1, depending on which one of the vertices you need.
     * @param vertexStore Where to store the result
     */
    getEdgeVertex(edgeIndex: number, firstOrSecond: number, vertexStore: Vec3): void;
    /**
     * Get a vector along an edge.
     */
    getEdgeVector(edgeIndex: number, vectorStore: Vec3): void;
    /**
     * Get face normal given 3 vertices
     */
    static computeNormal(va: Vec3, vb: Vec3, vc: Vec3, target: Vec3): void;
    /**
     * Get vertex i.
     * @return The "out" vector object
     */
    getVertex(i: number, out: Vec3): Vec3;
    /**
     * Get raw vertex i
     * @return The "out" vector object
     */
    private _getUnscaledVertex;
    /**
     * Get a vertex from the trimesh,transformed by the given position and quaternion.
     * @return The "out" vector object
     */
    getWorldVertex(i: number, pos: Vec3, quat: Quaternion, out: Vec3): Vec3;
    /**
     * Get the three vertices for triangle i.
     */
    getTriangleVertices(i: number, a: Vec3, b: Vec3, c: Vec3): void;
    /**
     * Compute the normal of triangle i.
     * @return The "target" vector object
     */
    getNormal(i: number, target: Vec3): Vec3;
    /**
     * @return The "target" vector object
     */
    calculateLocalInertia(mass: number, target: Vec3): Vec3;
    /**
     * Compute the local AABB for the trimesh
     */
    computeLocalAABB(aabb: AABB): void;
    /**
     * Update the `.aabb` property
     */
    updateAABB(): void;
    /**
     * Will update the `.boundingSphereRadius` property
     */
    updateBoundingSphereRadius(): void;
    /**
     * calculateWorldAABB
     */
    calculateWorldAABB(pos: Vec3, quat: Quaternion, min: Vec3, max: Vec3): void;
    /**
     * Get approximate volume: the box of the local bounding box, as {@link calculateLocalInertia} (a trimesh need not be
     * closed). It was the bounding sphere's radius times 4π/3 (not its cube).
     */
    volume(): number;
    /**
     * Create a Trimesh instance, shaped as a torus.
     */
    static createTorus(radius?: number, tube?: number, radialSegments?: number, tubularSegments?: number, arc?: number): Trimesh;
}

/**
 * For pooling objects that can be reused.
 */
declare class Pool {
    /**
     * The objects array.
     */
    objects: any[];
    /**
     * The type of the objects.
     */
    type: any;
    /**
     * Release an object after use
     */
    release(...args: any[]): Pool;
    /**
     * Get an object
     */
    get(): any;
    /**
     * Construct an object. Should be implemented in each subclass.
     */
    constructObject(): void;
    /**
     * @return Self, for chaining
     */
    resize(size: number): Pool;
}

/**
 * Vec3Pool
 */
declare class Vec3Pool extends Pool {
    type: typeof Vec3;
    /**
     * Construct a vector
     */
    constructObject(): Vec3;
}

/**
 * An element containing 6 entries, 3 spatial and 3 rotational degrees of freedom.
 */
declare class JacobianElement {
    /**
     * spatial
     */
    spatial: Vec3;
    /**
     * rotational
     */
    rotational: Vec3;
    constructor();
    /**
     * Multiply with other JacobianElement
     */
    multiplyElement(element: JacobianElement): number;
    /**
     * Multiply with two vectors
     */
    multiplyVectors(spatial: Vec3, rotational: Vec3): number;
}

/**
 * Equation base class.
 *
 * `a`, `b` and `eps` are {@link https://www8.cs.umu.se/kurser/5DV058/VT15/lectures/SPOOKlabnotes.pdf SPOOK} parameters that default to `0.0`. See {@link https://github.com/schteppe/cannon.js/issues/238#issuecomment-147172327 this exchange} for more details on Cannon's physics implementation.
 */
declare class Equation {
    id: number;
    /**
     * Minimum (read: negative max) force (N) to be applied by the constraint.
     */
    minForce: number;
    /**
     * Maximum (read: positive max) force (N) to be applied by the constraint.
     */
    maxForce: number;
    bi: Body;
    bj: Body;
    si: Shape;
    sj: Shape;
    /**
     * SPOOK parameter
     */
    a: number;
    /**
     * SPOOK parameter
     */
    b: number;
    /**
     * SPOOK parameter
     */
    eps: number;
    jacobianElementA: JacobianElement;
    jacobianElementB: JacobianElement;
    enabled: boolean;
    /**
     * The force (N, or N m for an angular equation) the last step added to the bodies.
     */
    multiplier: number;
    /**
     * Its index in the solver's equations while a solver runs (set by the solver), -1 before.
     */
    solverIndex: number;
    /**
     * The impulse (N s) the solver starts this equation from: warm starting. The World sets it on contacts and their
     * friction from the matching contact of the last step (see {@link World.warmStarting}); 0 starts from rest. The solver
     * clamps it to the equation's bounds.
     */
    warmStartImpulse: number;
    static idCounter: number;
    constructor(bi: Body, bj: Body, minForce?: number, maxForce?: number);
    /**
     * Recalculates a, b, and eps.
     *
     * The Equation constructor sets typical SPOOK parameters as such:
     * * `stiffness` = 1e7
     * * `relaxation` = 4
     * * `timeStep`= 1 / 60, _note the hardcoded refresh rate._
     */
    setSpookParams(stiffness: number, relaxation: number, timeStep: number): void;
    /**
     * Computes the right hand side of the SPOOK equation
     */
    computeB(a: number, b: number, h: number): number;
    /**
     * Computes G*q, where q are the generalized body coordinates
     */
    computeGq(): number;
    /**
     * Computes G*W, where W are the body velocities
     */
    computeGW(): number;
    /**
     * Computes G*Wlambda, where W are the body velocities
     */
    computeGWlambda(): number;
    /**
     * Computes G*inv(M)*f, where M is the mass matrix with diagonal blocks for each body, and f are the forces on the bodies.
     */
    computeGiMf(): number;
    /**
     * Computes G*inv(M)*G'
     */
    computeGiMGt(): number;
    /**
     * Add constraint velocity to the bodies.
     */
    addToWlambda(deltalambda: number): void;
    /**
     * Compute the denominator part of the SPOOK equation: C = G*inv(M)*G' + eps
     */
    computeC(): number;
}

/**
 * Contact/non-penetration constraint equation
 */
declare class ContactEquation extends Equation {
    /**
     * "bounciness": u1 = -e*u0
     */
    restitution: number;
    /**
     * World-oriented vector that goes from the center of bi to the contact point.
     */
    ri: Vec3;
    /**
     * World-oriented vector that starts in body j position and goes to the contact point.
     */
    rj: Vec3;
    /**
     * Contact normal, pointing out of body i.
     */
    ni: Vec3;
    /**
     * @param maxForce The largest force (N) the contact pushes with. Unbounded by default, as a contact must not let a heavy
     *   body sink.
     */
    constructor(bodyA: Body, bodyB: Body, maxForce?: number);
    computeB(h: number): number;
    /**
     * Get the current relative velocity in the contact point.
     */
    getImpactVelocityAlongNormal(): number;
}

/**
 * Constrains the slipping in a contact along a tangent.
 *
 * Coulomb friction: the solver bounds the friction impulse by `frictionCoefficient` times the impulse of its
 * {@link contactEquations} (their sum, for a friction averaged over several contacts), each iteration, as Box2D and
 * Bullet do. `minForce` / `maxForce` bound it further (in N; unbounded by default).
 */
declare class FrictionEquation extends Equation {
    ri: Vec3;
    rj: Vec3;
    t: Vec3;
    /**
     * The friction coefficient (mu): the friction is at most mu times the normal force of {@link contactEquations}.
     */
    frictionCoefficient: number;
    /**
     * The contacts whose normal force bounds this friction. Empty: only `minForce` / `maxForce` bound it.
     */
    contactEquations: ContactEquation[];
    /**
     * @param slipForce A bound on the friction force (N), besides Coulomb's. Unbounded by default.
     */
    constructor(bodyA: Body, bodyB: Body, slipForce?: number);
    computeB(h: number): number;
}

/**
 * Particle shape.
 * @example
 *     const particleShape = new CANNON.Particle()
 *     const particleBody = new CANNON.Body({ mass: 1, shape: particleShape })
 *     world.addBody(particleBody)
 */
declare class Particle extends Shape {
    constructor();
    /**
     * calculateLocalInertia
     */
    calculateLocalInertia(mass: number, target?: Vec3): Vec3;
    volume(): number;
    updateBoundingSphereRadius(): void;
    calculateWorldAABB(pos: Vec3, quat: Quaternion, min: Vec3, max: Vec3): void;
}

/**
 * Cylinder class.
 * @example
 *     const radiusTop = 0.5
 *     const radiusBottom = 0.5
 *     const height = 2
 *     const numSegments = 12
 *     const cylinderShape = new CANNON.Cylinder(radiusTop, radiusBottom, height, numSegments)
 *     const cylinderBody = new CANNON.Body({ mass: 1, shape: cylinderShape })
 *     world.addBody(cylinderBody)
 */
declare class Cylinder extends ConvexPolyhedron {
    /** The radius of the top of the Cylinder. */
    radiusTop: number;
    /** The radius of the bottom of the Cylinder. */
    radiusBottom: number;
    /** The height of the Cylinder. */
    height: number;
    /** The number of segments to build the cylinder out of. */
    numSegments: number;
    /**
     * @param radiusTop The radius of the top of the Cylinder.
     * @param radiusBottom The radius of the bottom of the Cylinder.
     * @param height The height of the Cylinder.
     * @param numSegments The number of segments to build the cylinder out of.
     */
    constructor(radiusTop?: number, radiusBottom?: number, height?: number, numSegments?: number);
}

declare type ContactMaterialOptions = ConstructorParameters<typeof ContactMaterial>[2];
/**
 * Defines what happens when two materials meet.
 * @todo Refactor materials to materialA and materialB
 */
declare class ContactMaterial {
    /**
     * Identifier of this material.
     */
    id: number;
    /**
     * Participating materials.
     */
    materials: [Material, Material];
    /**
     * Friction coefficient.
     * @default 0.3
     */
    friction: number;
    /**
     * Restitution coefficient.
     * @default 0.3
     */
    restitution: number;
    /**
     * Stiffness of the produced contact equations.
     * @default 1e7
     */
    contactEquationStiffness: number;
    /**
     * Relaxation time of the produced contact equations.
     * @default 3
     */
    contactEquationRelaxation: number;
    /**
     * Stiffness of the produced friction equations.
     * @default 1e7
     */
    frictionEquationStiffness: number;
    /**
     * Relaxation time of the produced friction equations
     * @default 3
     */
    frictionEquationRelaxation: number;
    static idCounter: number;
    constructor(m1: Material, m2: Material, options: {
        /**
         * Friction coefficient.
         * @default 0.3
         */
        friction?: number;
        /**
         * Restitution coefficient.
         * @default 0.3
         */
        restitution?: number;
        /**
         * Stiffness of the produced contact equations.
         * @default 1e7
         */
        contactEquationStiffness?: number;
        /**
         * Relaxation time of the produced contact equations.
         * @default 3
         */
        contactEquationRelaxation?: number;
        /**
         * Stiffness of the produced friction equations.
         * @default 1e7
         */
        frictionEquationStiffness?: number;
        /**
         * Relaxation time of the produced friction equations
         * @default 3
         */
        frictionEquationRelaxation?: number;
    });
}

declare const COLLISION_TYPES: {
    sphereSphere: 1;
    spherePlane: 3;
    boxBox: 4;
    sphereBox: 5;
    planeBox: 6;
    convexConvex: 16;
    sphereConvex: 17;
    planeConvex: 18;
    boxConvex: 20;
    sphereHeightfield: 33;
    boxHeightfield: 36;
    convexHeightfield: 48;
    sphereParticle: 65;
    planeParticle: 66;
    boxParticle: 68;
    convexParticle: 80;
    cylinderCylinder: 128;
    sphereCylinder: 129;
    planeCylinder: 130;
    boxCylinder: 132;
    convexCylinder: 144;
    heightfieldCylinder: 160;
    particleCylinder: 192;
    sphereTrimesh: 257;
    planeTrimesh: 258;
};
declare type CollisionType = typeof COLLISION_TYPES[keyof typeof COLLISION_TYPES];
/**
 * Helper class for the World. Generates ContactEquations.
 * @todo Sphere-ConvexPolyhedron contacts
 * @todo Contact reduction
 * @todo should move methods to prototype
 */
declare class Narrowphase {
    /**
     * Internal storage of pooled contact points.
     */
    contactPointPool: ContactEquation[];
    frictionEquationPool: FrictionEquation[];
    result: ContactEquation[];
    frictionResult: FrictionEquation[];
    /**
     * Pooled vectors.
     */
    v3pool: Vec3Pool;
    world: World;
    currentContactMaterial: ContactMaterial;
    enableFrictionReduction: boolean;
    get [COLLISION_TYPES.sphereSphere](): (si: Sphere, sj: Sphere, xi: Vec3, xj: Vec3, qi: Quaternion, qj: Quaternion, bi: Body, bj: Body, rsi?: Shape | null | undefined, rsj?: Shape | null | undefined, justTest?: boolean | undefined) => boolean | void;
    get [COLLISION_TYPES.spherePlane](): (si: Sphere, sj: Plane, xi: Vec3, xj: Vec3, qi: Quaternion, qj: Quaternion, bi: Body, bj: Body, rsi?: Shape | null | undefined, rsj?: Shape | null | undefined, justTest?: boolean | undefined) => true | void;
    get [COLLISION_TYPES.boxBox](): (si: Box, sj: Box, xi: Vec3, xj: Vec3, qi: Quaternion, qj: Quaternion, bi: Body, bj: Body, rsi?: Shape | null | undefined, rsj?: Shape | null | undefined, justTest?: boolean | undefined) => true | void;
    get [COLLISION_TYPES.sphereBox](): (si: Sphere, sj: Box, xi: Vec3, xj: Vec3, qi: Quaternion, qj: Quaternion, bi: Body, bj: Body, rsi?: Shape | null | undefined, rsj?: Shape | null | undefined, justTest?: boolean | undefined) => true | void;
    get [COLLISION_TYPES.planeBox](): (si: Plane, sj: Box, xi: Vec3, xj: Vec3, qi: Quaternion, qj: Quaternion, bi: Body, bj: Body, rsi?: Shape | null | undefined, rsj?: Shape | null | undefined, justTest?: boolean | undefined) => true | void;
    get [COLLISION_TYPES.convexConvex](): (si: ConvexPolyhedron, sj: ConvexPolyhedron, xi: Vec3, xj: Vec3, qi: Quaternion, qj: Quaternion, bi: Body, bj: Body, rsi?: Shape | null | undefined, rsj?: Shape | null | undefined, justTest?: boolean | undefined, faceListA?: number[] | null | undefined, faceListB?: number[] | null | undefined) => true | void;
    get [COLLISION_TYPES.sphereConvex](): (si: Sphere, sj: ConvexPolyhedron, xi: Vec3, xj: Vec3, qi: Quaternion, qj: Quaternion, bi: Body, bj: Body, rsi?: Shape | null | undefined, rsj?: Shape | null | undefined, justTest?: boolean | undefined) => true | void;
    get [COLLISION_TYPES.planeConvex](): (planeShape: Plane, convexShape: ConvexPolyhedron, planePosition: Vec3, convexPosition: Vec3, planeQuat: Quaternion, convexQuat: Quaternion, planeBody: Body, convexBody: Body, si?: Shape | undefined, sj?: Shape | undefined, justTest?: boolean | undefined) => true | void;
    get [COLLISION_TYPES.boxConvex](): (si: Box, sj: ConvexPolyhedron, xi: Vec3, xj: Vec3, qi: Quaternion, qj: Quaternion, bi: Body, bj: Body, rsi?: Shape | null | undefined, rsj?: Shape | null | undefined, justTest?: boolean | undefined) => true | void;
    get [COLLISION_TYPES.sphereHeightfield](): (sphereShape: Sphere, hfShape: Heightfield, spherePos: Vec3, hfPos: Vec3, sphereQuat: Quaternion, hfQuat: Quaternion, sphereBody: Body, hfBody: Body, rsi?: Shape | null | undefined, rsj?: Shape | null | undefined, justTest?: boolean | undefined) => true | void;
    get [COLLISION_TYPES.boxHeightfield](): (si: Box, sj: Heightfield, xi: Vec3, xj: Vec3, qi: Quaternion, qj: Quaternion, bi: Body, bj: Body, rsi?: Shape | null | undefined, rsj?: Shape | null | undefined, justTest?: boolean | undefined) => true | void;
    get [COLLISION_TYPES.convexHeightfield](): (convexShape: ConvexPolyhedron, hfShape: Heightfield, convexPos: Vec3, hfPos: Vec3, convexQuat: Quaternion, hfQuat: Quaternion, convexBody: Body, hfBody: Body, rsi?: Shape | null | undefined, rsj?: Shape | null | undefined, justTest?: boolean | undefined) => true | void;
    get [COLLISION_TYPES.sphereParticle](): (sj: Sphere, si: Particle, xj: Vec3, xi: Vec3, qj: Quaternion, qi: Quaternion, bj: Body, bi: Body, rsi?: Shape | null | undefined, rsj?: Shape | null | undefined, justTest?: boolean | undefined) => true | void;
    get [COLLISION_TYPES.planeParticle](): (sj: Plane, si: Particle, xj: Vec3, xi: Vec3, qj: Quaternion, qi: Quaternion, bj: Body, bi: Body, rsi?: Shape | null | undefined, rsj?: Shape | null | undefined, justTest?: boolean | undefined) => true | void;
    get [COLLISION_TYPES.boxParticle](): (si: Box, sj: Particle, xi: Vec3, xj: Vec3, qi: Quaternion, qj: Quaternion, bi: Body, bj: Body, rsi?: Shape | null | undefined, rsj?: Shape | null | undefined, justTest?: boolean | undefined) => true | void;
    get [COLLISION_TYPES.convexParticle](): (sj: ConvexPolyhedron, si: Particle, xj: Vec3, xi: Vec3, qj: Quaternion, qi: Quaternion, bj: Body, bi: Body, rsi?: Shape | null | undefined, rsj?: Shape | null | undefined, justTest?: boolean | undefined) => true | void;
    get [COLLISION_TYPES.cylinderCylinder](): (si: ConvexPolyhedron, sj: ConvexPolyhedron, xi: Vec3, xj: Vec3, qi: Quaternion, qj: Quaternion, bi: Body, bj: Body, rsi?: Shape | null | undefined, rsj?: Shape | null | undefined, justTest?: boolean | undefined, faceListA?: number[] | null | undefined, faceListB?: number[] | null | undefined) => true | void;
    get [COLLISION_TYPES.sphereCylinder](): (si: Sphere, sj: ConvexPolyhedron, xi: Vec3, xj: Vec3, qi: Quaternion, qj: Quaternion, bi: Body, bj: Body, rsi?: Shape | null | undefined, rsj?: Shape | null | undefined, justTest?: boolean | undefined) => true | void;
    get [COLLISION_TYPES.planeCylinder](): (planeShape: Plane, convexShape: ConvexPolyhedron, planePosition: Vec3, convexPosition: Vec3, planeQuat: Quaternion, convexQuat: Quaternion, planeBody: Body, convexBody: Body, si?: Shape | undefined, sj?: Shape | undefined, justTest?: boolean | undefined) => true | void;
    get [COLLISION_TYPES.boxCylinder](): (si: Box, sj: ConvexPolyhedron, xi: Vec3, xj: Vec3, qi: Quaternion, qj: Quaternion, bi: Body, bj: Body, rsi?: Shape | null | undefined, rsj?: Shape | null | undefined, justTest?: boolean | undefined) => true | void;
    get [COLLISION_TYPES.convexCylinder](): (si: ConvexPolyhedron, sj: ConvexPolyhedron, xi: Vec3, xj: Vec3, qi: Quaternion, qj: Quaternion, bi: Body, bj: Body, rsi?: Shape | null | undefined, rsj?: Shape | null | undefined, justTest?: boolean | undefined, faceListA?: number[] | null | undefined, faceListB?: number[] | null | undefined) => true | void;
    get [COLLISION_TYPES.heightfieldCylinder](): (hfShape: Heightfield, convexShape: Cylinder, hfPos: Vec3, convexPos: Vec3, hfQuat: Quaternion, convexQuat: Quaternion, hfBody: Body, convexBody: Body, rsi?: Shape | null | undefined, rsj?: Shape | null | undefined, justTest?: boolean | undefined) => true | void;
    get [COLLISION_TYPES.particleCylinder](): (si: Particle, sj: Cylinder, xi: Vec3, xj: Vec3, qi: Quaternion, qj: Quaternion, bi: Body, bj: Body, rsi?: Shape | null | undefined, rsj?: Shape | null | undefined, justTest?: boolean | undefined) => true | void;
    get [COLLISION_TYPES.sphereTrimesh](): (sphereShape: Sphere, trimeshShape: Trimesh, spherePos: Vec3, trimeshPos: Vec3, sphereQuat: Quaternion, trimeshQuat: Quaternion, sphereBody: Body, trimeshBody: Body, rsi?: Shape | null | undefined, rsj?: Shape | null | undefined, justTest?: boolean | undefined) => true | void;
    get [COLLISION_TYPES.planeTrimesh](): (planeShape: Plane, trimeshShape: Trimesh, planePos: Vec3, trimeshPos: Vec3, planeQuat: Quaternion, trimeshQuat: Quaternion, planeBody: Body, trimeshBody: Body, rsi?: Shape | null | undefined, rsj?: Shape | null | undefined, justTest?: boolean | undefined) => true | void;
    constructor(world: World);
    /**
     * Make a contact object, by using the internal pool or creating a new one.
     */
    createContactEquation(bi: Body, bj: Body, si: Shape, sj: Shape, overrideShapeA?: Shape | null, overrideShapeB?: Shape | null): ContactEquation;
    createFrictionEquationsFromContact(contactEquation: ContactEquation, outArray: FrictionEquation[]): boolean;
    /**
     * Take the average N latest contact point on the plane.
     */
    createFrictionFromAverage(numContacts: number): void;
    /**
     * Generate all contacts between a list of body pairs
     * @param p1 Array of body indices
     * @param p2 Array of body indices
     * @param result Array to store generated contacts
     * @param oldcontacts Optional. Array of reusable contact objects
     */
    getContacts(p1: Body[], p2: Body[], world: World, result: ContactEquation[], oldcontacts: ContactEquation[], frictionResult: FrictionEquation[], frictionPool: FrictionEquation[]): void;
    sphereSphere(si: Sphere, sj: Sphere, xi: Vec3, xj: Vec3, qi: Quaternion, qj: Quaternion, bi: Body, bj: Body, rsi?: Shape | null, rsj?: Shape | null, justTest?: boolean): boolean | void;
    spherePlane(si: Sphere, sj: Plane, xi: Vec3, xj: Vec3, qi: Quaternion, qj: Quaternion, bi: Body, bj: Body, rsi?: Shape | null, rsj?: Shape | null, justTest?: boolean): true | void;
    boxBox(si: Box, sj: Box, xi: Vec3, xj: Vec3, qi: Quaternion, qj: Quaternion, bi: Body, bj: Body, rsi?: Shape | null, rsj?: Shape | null, justTest?: boolean): true | void;
    sphereBox(si: Sphere, sj: Box, xi: Vec3, xj: Vec3, qi: Quaternion, qj: Quaternion, bi: Body, bj: Body, rsi?: Shape | null, rsj?: Shape | null, justTest?: boolean): true | void;
    planeBox(si: Plane, sj: Box, xi: Vec3, xj: Vec3, qi: Quaternion, qj: Quaternion, bi: Body, bj: Body, rsi?: Shape | null, rsj?: Shape | null, justTest?: boolean): true | void;
    convexConvex(si: ConvexPolyhedron, sj: ConvexPolyhedron, xi: Vec3, xj: Vec3, qi: Quaternion, qj: Quaternion, bi: Body, bj: Body, rsi?: Shape | null, rsj?: Shape | null, justTest?: boolean, faceListA?: number[] | null, faceListB?: number[] | null): true | void;
    sphereConvex(si: Sphere, sj: ConvexPolyhedron, xi: Vec3, xj: Vec3, qi: Quaternion, qj: Quaternion, bi: Body, bj: Body, rsi?: Shape | null, rsj?: Shape | null, justTest?: boolean): true | void;
    planeConvex(planeShape: Plane, convexShape: ConvexPolyhedron, planePosition: Vec3, convexPosition: Vec3, planeQuat: Quaternion, convexQuat: Quaternion, planeBody: Body, convexBody: Body, si?: Shape, sj?: Shape, justTest?: boolean): true | void;
    boxConvex(si: Box, sj: ConvexPolyhedron, xi: Vec3, xj: Vec3, qi: Quaternion, qj: Quaternion, bi: Body, bj: Body, rsi?: Shape | null, rsj?: Shape | null, justTest?: boolean): true | void;
    sphereHeightfield(sphereShape: Sphere, hfShape: Heightfield, spherePos: Vec3, hfPos: Vec3, sphereQuat: Quaternion, hfQuat: Quaternion, sphereBody: Body, hfBody: Body, rsi?: Shape | null, rsj?: Shape | null, justTest?: boolean): true | void;
    boxHeightfield(si: Box, sj: Heightfield, xi: Vec3, xj: Vec3, qi: Quaternion, qj: Quaternion, bi: Body, bj: Body, rsi?: Shape | null, rsj?: Shape | null, justTest?: boolean): true | void;
    convexHeightfield(convexShape: ConvexPolyhedron, hfShape: Heightfield, convexPos: Vec3, hfPos: Vec3, convexQuat: Quaternion, hfQuat: Quaternion, convexBody: Body, hfBody: Body, rsi?: Shape | null, rsj?: Shape | null, justTest?: boolean): true | void;
    sphereParticle(sj: Sphere, si: Particle, xj: Vec3, xi: Vec3, qj: Quaternion, qi: Quaternion, bj: Body, bi: Body, rsi?: Shape | null, rsj?: Shape | null, justTest?: boolean): true | void;
    planeParticle(sj: Plane, si: Particle, xj: Vec3, xi: Vec3, qj: Quaternion, qi: Quaternion, bj: Body, bi: Body, rsi?: Shape | null, rsj?: Shape | null, justTest?: boolean): true | void;
    boxParticle(si: Box, sj: Particle, xi: Vec3, xj: Vec3, qi: Quaternion, qj: Quaternion, bi: Body, bj: Body, rsi?: Shape | null, rsj?: Shape | null, justTest?: boolean): true | void;
    convexParticle(sj: ConvexPolyhedron, si: Particle, xj: Vec3, xi: Vec3, qj: Quaternion, qi: Quaternion, bj: Body, bi: Body, rsi?: Shape | null, rsj?: Shape | null, justTest?: boolean): true | void;
    heightfieldCylinder(hfShape: Heightfield, convexShape: Cylinder, hfPos: Vec3, convexPos: Vec3, hfQuat: Quaternion, convexQuat: Quaternion, hfBody: Body, convexBody: Body, rsi?: Shape | null, rsj?: Shape | null, justTest?: boolean): true | void;
    particleCylinder(si: Particle, sj: Cylinder, xi: Vec3, xj: Vec3, qi: Quaternion, qj: Quaternion, bi: Body, bj: Body, rsi?: Shape | null, rsj?: Shape | null, justTest?: boolean): true | void;
    sphereTrimesh(sphereShape: Sphere, trimeshShape: Trimesh, spherePos: Vec3, trimeshPos: Vec3, sphereQuat: Quaternion, trimeshQuat: Quaternion, sphereBody: Body, trimeshBody: Body, rsi?: Shape | null, rsj?: Shape | null, justTest?: boolean): true | void;
    planeTrimesh(planeShape: Plane, trimeshShape: Trimesh, planePos: Vec3, trimeshPos: Vec3, planeQuat: Quaternion, trimeshQuat: Quaternion, planeBody: Body, trimeshBody: Body, rsi?: Shape | null, rsj?: Shape | null, justTest?: boolean): true | void;
}

/**
 * Collision "matrix".
 * It's actually a triangular-shaped array of whether two bodies are touching this step, for reference next step
 */
declare class ArrayCollisionMatrix {
    /**
     * The matrix storage.
     */
    matrix: number[];
    constructor();
    /**
     * Get an element
     */
    get(bi: Body, bj: Body): number;
    /**
     * Set an element
     */
    set(bi: Body, bj: Body, value: boolean): void;
    /**
     * Sets all elements to zero
     */
    reset(): void;
    /**
     * Sets the max number of objects
     */
    setNumObjects(n: number): void;
}

/**
 * The body or shape pairs in contact this step and the last, for the begin / end contact events: insertion-sorted
 * pair keys, diffed in linear time.
 */
declare class OverlapKeeper {
    current: number[];
    previous: number[];
    /**
     * @todo Remove useless constructor
     */
    constructor();
    /**
     * The key of the pair (i, j), the same for (j, i). Ids are body or shape ids, from counters that only grow: keys
     * were `i << 16 | j`, which overflowed once an id passed 32,767 (the events then carried null bodies and shapes and
     * stopped).
     */
    getKey(i: number, j: number): number;
    /**
     * set
     */
    set(i: number, j: number): void;
    /**
     * tick
     */
    tick(): void;
    /**
     * getDiff
     */
    getDiff(additions: number[], removals: number[]): void;
}

/**
 * TupleDictionary
 */
declare class TupleDictionary {
    data: {
        [id: string]: any;
        keys: string[];
    };
    /** get */
    get(i: number, j: number): any;
    /** set */
    set(i: number, j: number, value: any): void;
    /** delete */
    delete(i: number, j: number): void;
    /** reset */
    reset(): void;
}

/**
 * Base class for broadphase implementations
 * @author schteppe
 */
declare class Broadphase {
    /**
     * The world to search for collisions in.
     */
    world: World | null;
    /**
     * If set to true, the broadphase uses bounding boxes for intersection tests, else it uses bounding spheres.
     */
    useBoundingBoxes: boolean;
    /**
     * Set to true if the objects in the world moved.
     */
    dirty: boolean;
    constructor();
    /**
     * Get the collision pairs from the world
     * @param world The world to search in
     * @param p1 Empty array to be filled with body objects
     * @param p2 Empty array to be filled with body objects
     */
    collisionPairs(world: World, p1: Body[], p2: Body[]): void;
    /**
     * Check if a body pair needs to be intersection tested at all.
     */
    needBroadphaseCollision(bodyA: Body, bodyB: Body): boolean;
    /**
     * Check if the bounding volumes of two bodies intersect.
     */
    intersectionTest(bodyA: Body, bodyB: Body, pairs1: Body[], pairs2: Body[]): void;
    /**
     * Check if the bounding spheres of two bodies are intersecting.
     * @param pairs1 bodyA is appended to this array if intersection
     * @param pairs2 bodyB is appended to this array if intersection
     */
    doBoundingSphereBroadphase(bodyA: Body, bodyB: Body, pairs1: Body[], pairs2: Body[]): void;
    /**
     * Check if the bounding boxes of two bodies are intersecting.
     */
    doBoundingBoxBroadphase(bodyA: Body, bodyB: Body, pairs1: Body[], pairs2: Body[]): void;
    /**
     * Removes duplicate pairs from the pair arrays.
     */
    makePairsUnique(pairs1: Body[], pairs2: Body[]): void;
    /**
     * To be implemented by subcasses
     */
    setWorld(world: World): void;
    /**
     * Check if the bounding spheres of two bodies overlap.
     */
    static boundingSphereCheck(bodyA: Body, bodyB: Body): boolean;
    /**
     * Returns all the bodies within the AABB.
     */
    aabbQuery(world: World, aabb: AABB, result: Body[]): Body[];
}

/**
 * Constraint equation solver base class.
 */
declare class Solver {
    /**
     * All equations to be solved
     */
    equations: Equation[];
    /**
     * @todo remove useless constructor
     */
    constructor();
    /**
     * Should be implemented in subclasses!
     * @todo use abstract
     * @return number of iterations performed
     */
    solve(dt: number, world: World): number;
    /**
     * Add an equation
     */
    addEquation(eq: Equation): void;
    /**
     * Remove an equation
     */
    removeEquation(eq: Equation): void;
    /**
     * Add all equations
     */
    removeAllEquations(): void;
}

declare type ConstraintOptions = ConstructorParameters<typeof Constraint>[2];
/**
 * Constraint base class
 */
declare class Constraint {
    /**
     * Equations to be solved in this constraint.
     */
    equations: Equation[];
    /**
     * Body A.
     */
    bodyA: Body;
    /**
     * Body B.
     */
    bodyB: Body;
    id: number;
    /**
     * Set to false if you don't want the bodies to collide when they are connected.
     */
    collideConnected: boolean;
    static idCounter: number;
    constructor(bodyA: Body, bodyB: Body, options?: {
        /**
         * Set to false if you don't want the bodies to collide when they are connected.
         * @default true
         */
        collideConnected?: boolean;
        /**
         * Set to false if you don't want the bodies to wake up when they are connected.
         * @default true
         */
        wakeUpBodies?: boolean;
    });
    /**
     * Update all the equations with data.
     */
    update(): void;
    /**
     * Enables all equations in the constraint.
     */
    enable(): void;
    /**
     * Disables all equations in the constraint.
     */
    disable(): void;
}

/**
 * Carries the contacts' and their friction's impulses from one step to the next: warm starting.
 *
 * cannon-es makes its contacts again every step, with no feature ids, so a contact is matched to one of the last step
 * by its bodies and shapes and its contact point on each body, in the body's frame: the nearest one closer than
 * `threshold` times the smaller shape's bounding radius on both bodies. This is Bullet's `getCacheEntry` (the nearest
 * point within the relative contact breaking threshold, `gContactBreakingThreshold` 0.02 of the shape's
 * `getAngularMotionDisc`), checked on both bodies as Jolt's `ContactConstraintManager` (and parry's
 * `match_contacts_using_positions`) do. A new contact with no match starts from 0.
 *
 * Friction is carried only where it is the shape pair's only friction: a single contact point, or the averaged pair of
 * `Narrowphase.enableFrictionReduction` (Jolt keeps one friction per manifold and warm-starts it). With a friction pair at
 * each of several points (a box face on the ground: 8 friction equations for 3 tangential degrees of freedom) the
 * friction impulses are not unique, and carried from step to step they wind up in that null space towards the Coulomb
 * bounds: carrying them, a column of 5 cubes jitters at 0.046 m/s instead of 0.005. Those start from 0, as all friction
 * does in Bullet 3
 * (`btSequentialImpulseConstraintSolver::setFrictionConstraintImpulse`; Bullet 2.82 warm-started it). A carried friction
 * impulse is kept as a vector (`t1 lambda1 + t2 lambda2`) and projected on the new tangents: they follow the normal, and
 * `Vec3.tangents` changes them abruptly at some normals. An averaged friction is kept with its first contact and found
 * through any of its contacts.
 *
 * Deterministic: it looks up by key and walks lists built in the contacts' order; it never iterates a Map.
 */
declare class WarmStartCache {
    private cache;
    private cacheCount;
    private heads;
    private next;
    private nextHeads;
    private dt;
    /** Per contact of the current step: its point on each body in the body's frame, and its cached contact (or -1). */
    private localA;
    private localB;
    private match;
    private swapped;
    private contactIndex;
    /** The current step's contacts by body pair: the last contact of each pair, and the next one of the same pair. */
    private stepHeads;
    private stepNext;
    /** Per contact of the current step: whether it is the only contact of its bodies and shapes. */
    private single;
    /** Forgets the cached contacts: the next step starts from 0. */
    clear(): void;
    /**
     * Sets the warmStartImpulse of the step's contacts and friction equations from the matching contacts of the last
     * step, scaled by `factor` and by the ratio of the time steps (an impulse is a force times the step; Box2D's
     * `dtRatio`). Call after the narrowphase.
     * @param threshold The largest distance a contact point may move on each body, as a fraction of the smaller shape's
     *   bounding sphere radius.
     */
    apply(contacts: ContactEquation[], frictions: FrictionEquation[], dt: number, stepnumber: number, factor: number, threshold: number): void;
    /**
     * Keeps the step's contacts and their friction's impulses (from their `multiplier`) for the next step. Call after the
     * solver, before the bodies move. {@link apply} must have run on the same contacts.
     */
    store(contacts: ContactEquation[], frictions: FrictionEquation[], dt: number): void;
}

declare type WorldOptions = ConstructorParameters<typeof World>[0];
/**
 * The physics world
 */
declare class World extends EventTarget {
    /**
     * Currently / last used timestep. Is set to -1 if not available. This value is updated before each internal step, which means that it is "fresh" inside event callbacks.
     */
    dt: number;
    /**
     * Makes bodies go to sleep when they've been inactive.
     * @default false
     */
    allowSleep: boolean;
    /**
     * All the current contacts (instances of ContactEquation) in the world.
     */
    contacts: ContactEquation[];
    frictionEquations: FrictionEquation[];
    /**
     * How often to normalize quaternions. Set to 0 for every step, 1 for every second etc.. A larger value increases performance. If bodies tend to explode, set to a smaller value (zero to be sure nothing can go wrong).
     * @default 0
     */
    quatNormalizeSkip: number;
    /**
     * Set to true to use fast quaternion normalization. It is often enough accurate to use.
     * If bodies tend to explode, set to false.
     * @default false
     */
    quatNormalizeFast: boolean;
    /**
     * The wall-clock time since simulation start.
     */
    time: number;
    /**
     * Number of timesteps taken since start.
     */
    stepnumber: number;
    /**
     * Default and last timestep sizes.
     */
    default_dt: number;
    nextId: number;
    /**
     * The gravity of the world.
     */
    gravity: Vec3;
    /**
     * @deprecated Ignored. Friction is Coulomb's: mu times each contact's normal force, so it needs no gravity (it works
     *   with no gravity, on slopes and under stacked bodies). Setting it warns once.
     */
    get frictionGravity(): Vec3 | undefined;
    set frictionGravity(v: Vec3 | undefined);
    private _frictionGravity?;
    /**
     * Warm starting: the solver starts each contact (and a friction that is its pair's only one) from the impulse of the
     * matching contact of the last step instead of from 0 (Box2D, Bullet, Jolt), so the solver's iterations add up over
     * the steps: interlocked piles and towers carry their load and fall asleep (a 12-ring tower of 180 blocks at 10
     * iterations: asleep in 4 s, against 86 to 88 blocks awake at 2 s without). It does not steady single columns or
     * boxes on boxes, whose contact points come and go with the slightest tilt. See {@link WarmStartCache} for the matching.
     * @default true
     */
    warmStarting: boolean;
    /**
     * The share of the last step's impulse a matched contact starts from. Box2D and Jolt use 1 and Bullet 0.85
     * (`m_warmstartingFactor`), but they keep the position correction out of the impulses (a position solver) and their
     * contacts persist; cannon-es's SPOOK impulses carry the correction and its contacts come and go with the smallest
     * tilt. At 1 a tall structure never settles (the 360-block tower: all awake after 14 s); at 0.85 columns of boxes
     * jitter up to 10 times more than without warm starting (5 cubes, 10 blocks); at 0.7 no scene measured did worse
     * than without (see the README). It is also
     * scaled by the ratio of the time steps (Box2D's `dtRatio`), as an impulse is a force times the step.
     * @default 0.7
     */
    warmStartingFactor: number;
    /**
     * How far a contact point may move on each body from one step to the next and still be the same contact, as a
     * fraction of the smaller shape's bounding sphere radius (Bullet's relative contact breaking threshold, 0.02).
     * @default 0.02
     */
    warmStartingThreshold: number;
    /**
     * The last step's contacts and impulses, for warm starting.
     */
    warmStartCache: WarmStartCache;
    /**
     * The broadphase algorithm to use.
     * @default NaiveBroadphase
     */
    broadphase: Broadphase;
    /**
     * All bodies in this world
     */
    bodies: Body[];
    /**
     * True if any bodies are not sleeping, false if every body is sleeping.
     */
    hasActiveBodies: boolean;
    /**
     * The solver algorithm to use.
     * @default GSSolver
     */
    solver: Solver;
    constraints: Constraint[];
    narrowphase: Narrowphase;
    /**
     * collisionMatrix
     */
    collisionMatrix: ArrayCollisionMatrix;
    /**
     * CollisionMatrix from the previous step.
     */
    collisionMatrixPrevious: ArrayCollisionMatrix;
    bodyOverlapKeeper: OverlapKeeper;
    shapeOverlapKeeper: OverlapKeeper;
    /**
     * All added contactmaterials.
     */
    contactmaterials: ContactMaterial[];
    /**
     * Used to look up a ContactMaterial given two instances of Material.
     */
    contactMaterialTable: TupleDictionary;
    /**
     * The default material of the bodies.
     */
    defaultMaterial: Material;
    /**
     * This contact material is used if no suitable contactmaterial is found for a contact.
     */
    defaultContactMaterial: ContactMaterial;
    doProfiling: boolean;
    profile: {
        solve: number;
        makeContactConstraints: number;
        broadphase: number;
        integrate: number;
        narrowphase: number;
    };
    /**
     * Time accumulator for interpolation.
     * @see https://gafferongames.com/game-physics/fix-your-timestep/
     */
    accumulator: number;
    subsystems: any[];
    /**
     * Dispatched after a body has been added to the world.
     */
    addBodyEvent: {
        type: 'addBody';
        body: Body | null;
    };
    /**
     * Dispatched after a body has been removed from the world.
     */
    removeBodyEvent: {
        type: 'removeBody';
        body: Body | null;
    };
    idToBodyMap: {
        [id: number]: Body;
    };
    lastCallTime?: number;
    constructor(options?: {
        /**
         * The gravity of the world.
         */
        gravity?: Vec3;
        /**
         * @deprecated Ignored: friction is mu times each contact's normal force. Setting it warns once.
         */
        frictionGravity?: Vec3;
        /**
         * Makes bodies go to sleep when they've been inactive.
         * @default false
         */
        allowSleep?: boolean;
        /**
         * The broadphase algorithm to use.
         * @default NaiveBroadphase
         */
        broadphase?: Broadphase;
        /**
         * The solver algorithm to use.
         * @default GSSolver
         */
        solver?: Solver;
        /**
         * Set to true to use fast quaternion normalization. It is often enough accurate to use.
         * If bodies tend to explode, set to false.
         * @default false
         */
        quatNormalizeFast?: boolean;
        /**
         * How often to normalize quaternions. Set to 0 for every step, 1 for every second etc.. A larger value increases performance. If bodies tend to explode, set to a smaller value (zero to be sure nothing can go wrong).
         * @default 0
         */
        quatNormalizeSkip?: number;
        /**
         * Starts each contact and its friction from the last step's impulse of the matching contact.
         * @default true
         */
        warmStarting?: boolean;
        /**
         * The share of the last step's impulse a matched contact starts from.
         * @default 0.7
         */
        warmStartingFactor?: number;
        /**
         * How far a contact point may move on each body between steps and still match, as a fraction of the smaller
         * shape's bounding sphere radius.
         * @default 0.02
         */
        warmStartingThreshold?: number;
    });
    /**
     * Get the contact material between materials m1 and m2
     * @return The contact material if it was found.
     */
    getContactMaterial(m1: Material, m2: Material): ContactMaterial;
    /**
     * Store old collision state info
     */
    collisionMatrixTick(): void;
    /**
     * Add a constraint to the simulation.
     */
    addConstraint(c: Constraint): void;
    /**
     * Removes a constraint
     */
    removeConstraint(c: Constraint): void;
    /**
     * Raycast test
     * @deprecated Use .raycastAll, .raycastClosest or .raycastAny instead.
     */
    rayTest(from: Vec3, to: Vec3, result: RaycastResult | RaycastCallback): void;
    /**
     * Ray cast against all bodies. The provided callback will be executed for each hit with a RaycastResult as single argument.
     * @return True if any body was hit.
     */
    raycastAll(from?: Vec3, to?: Vec3, options?: RayOptions, callback?: RaycastCallback): boolean;
    /**
     * Ray cast, and stop at the first result. Note that the order is random - but the method is fast.
     * @return True if any body was hit.
     */
    raycastAny(from?: Vec3, to?: Vec3, options?: RayOptions, result?: RaycastResult): boolean;
    /**
     * Ray cast, and return information of the closest hit.
     * @return True if any body was hit.
     */
    raycastClosest(from?: Vec3, to?: Vec3, options?: RayOptions, result?: RaycastResult): boolean;
    /**
     * Add a rigid body to the simulation.
     * @todo If the simulation has not yet started, why recrete and copy arrays for each body? Accumulate in dynamic arrays in this case.
     * @todo Adding an array of bodies should be possible. This would save some loops too
     */
    addBody(body: Body): void;
    /**
     * Remove a rigid body from the simulation.
     */
    removeBody(body: Body): void;
    getBodyById(id: number): Body;
    /**
     * @todo Make a faster map
     */
    getShapeById(id: number): Shape | null;
    /**
     * Adds a contact material to the World
     */
    addContactMaterial(cmat: ContactMaterial): void;
    /**
     * Removes a contact material from the World.
     */
    removeContactMaterial(cmat: ContactMaterial): void;
    /**
     * Step the simulation forward keeping track of last called time
     * to be able to step the world at a fixed rate, independently of framerate.
     *
     * @param dt The fixed time step size to use (default: 1 / 60).
     * @param maxSubSteps Maximum number of fixed steps to take per function call (default: 10).
     * @see https://gafferongames.com/post/fix_your_timestep/
     * @example
     *     // Run the simulation independently of framerate every 1 / 60 ms
     *     world.fixedStep()
     */
    fixedStep(dt?: number, maxSubSteps?: number): void;
    /**
     * Step the physics world forward in time.
     *
     * There are two modes. The simple mode is fixed timestepping without interpolation. In this case you only use the first argument. The second case uses interpolation. In that you also provide the time since the function was last used, as well as the maximum fixed timesteps to take.
     *
     * @param dt The fixed time step size to use.
     * @param timeSinceLastCalled The time elapsed since the function was last called.
     * @param maxSubSteps Maximum number of fixed steps to take per function call (default: 10).
     * @see https://web.archive.org/web/20180426154531/http://bulletphysics.org/mediawiki-1.5.8/index.php/Stepping_The_World#What_do_the_parameters_to_btDynamicsWorld::stepSimulation_mean.3F
     * @example
     *     // fixed timestepping without interpolation
     *     world.step(1 / 60)
     */
    step(dt: number, timeSinceLastCalled?: number, maxSubSteps?: number): void;
    internalStep(dt: number): void;
    emitContactEvents(): void;
    /**
     * Sets all body forces in the world to zero.
     */
    clearForces(): void;
}

/**
 * RAY_MODES
 */
declare const RAY_MODES: {
    /** CLOSEST */
    readonly CLOSEST: 1;
    /** ANY */
    readonly ANY: 2;
    /** ALL */
    readonly ALL: 4;
};
/**
 * RayMode
 */
declare type RayMode = typeof RAY_MODES[keyof typeof RAY_MODES];
/**
 * RayOptions
 */
declare type RayOptions = {
    /**
     * from
     */
    from?: Vec3;
    /**
     * to
     */
    to?: Vec3;
    /**
     * mode
     */
    mode?: RayMode;
    /**
     * result
     */
    result?: RaycastResult;
    /**
     * If set to `true`, the ray skips any hits with normal.dot(rayDirection) < 0.
     * @default false
     */
    skipBackfaces?: boolean;
    /**
     * collisionFilterMask
     * @default -1
     */
    collisionFilterMask?: number;
    /**
     * collisionFilterGroup
     * @default -1
     */
    collisionFilterGroup?: number;
    /**
     * Set to `false` if you don't want the Ray to take `collisionResponse` flags into account on bodies and shapes.
     * @default true
     */
    checkCollisionResponse?: boolean;
    /**
     * callback
     */
    callback?: RaycastCallback;
};
declare type RaycastCallback = (result: RaycastResult) => void;
/**
 * A line in 3D space that intersects bodies and return points.
 */
declare class Ray {
    /**
     * from
     */
    from: Vec3;
    /**
     * to
     */
    to: Vec3;
    /**
     * direction
     */
    direction: Vec3;
    /**
     * The precision of the ray. Used when checking parallelity etc.
     * @default 0.0001
     */
    precision: number;
    /**
     * Set to `false` if you don't want the Ray to take `collisionResponse` flags into account on bodies and shapes.
     * @default true
     */
    checkCollisionResponse: boolean;
    /**
     * If set to `true`, the ray skips any hits with normal.dot(rayDirection) < 0.
     * @default false
     */
    skipBackfaces: boolean;
    /**
     * collisionFilterMask
     * @default -1
     */
    collisionFilterMask: number;
    /**
     * collisionFilterGroup
     * @default -1
     */
    collisionFilterGroup: number;
    /**
     * The intersection mode. Should be Ray.ANY, Ray.ALL or Ray.CLOSEST.
     * @default RAY.ANY
     */
    mode: number;
    /**
     * Current result object.
     */
    result: RaycastResult;
    /**
     * Will be set to `true` during intersectWorld() if the ray hit anything.
     */
    hasHit: boolean;
    /**
     * User-provided result callback. Will be used if mode is Ray.ALL.
     */
    callback: RaycastCallback;
    /**
     * CLOSEST
     */
    static CLOSEST: 1;
    /**
     * ANY
     */
    static ANY: 2;
    /**
     * ALL
     */
    static ALL: 4;
    get [Shape.types.SPHERE](): (sphere: Sphere, quat: Quaternion, position: Vec3, body: Body, reportedShape: Shape) => void;
    get [Shape.types.PLANE](): (shape: Plane, quat: Quaternion, position: Vec3, body: Body, reportedShape: Shape) => void;
    get [Shape.types.BOX](): (box: Box, quat: Quaternion, position: Vec3, body: Body, reportedShape: Shape) => void;
    get [Shape.types.CYLINDER](): (shape: ConvexPolyhedron, quat: Quaternion, position: Vec3, body: Body, reportedShape: Shape, options?: {
        faceList: number[];
    } | undefined) => void;
    get [Shape.types.CONVEXPOLYHEDRON](): (shape: ConvexPolyhedron, quat: Quaternion, position: Vec3, body: Body, reportedShape: Shape, options?: {
        faceList: number[];
    } | undefined) => void;
    get [Shape.types.HEIGHTFIELD](): (shape: Heightfield, quat: Quaternion, position: Vec3, body: Body, reportedShape: Shape) => void;
    get [Shape.types.TRIMESH](): (mesh: Trimesh, quat: Quaternion, position: Vec3, body: Body, reportedShape: Shape, options?: {
        faceList?: any[] | undefined;
    } | undefined) => void;
    constructor(from?: Vec3, to?: Vec3);
    /**
     * Do itersection against all bodies in the given World.
     * @return True if the ray hit anything, otherwise false.
     */
    intersectWorld(world: World, options: RayOptions): boolean;
    /**
     * Shoot a ray at a body, get back information about the hit.
     * @deprecated @param result set the result property of the Ray instead.
     */
    intersectBody(body: Body, result?: RaycastResult): void;
    /**
     * Shoot a ray at an array bodies, get back information about the hit.
     * @param bodies An array of Body objects.
     * @deprecated @param result set the result property of the Ray instead.
     *
     */
    intersectBodies(bodies: Body[], result?: RaycastResult): void;
    /**
     * Updates the direction vector.
     */
    private updateDirection;
    private intersectShape;
    _intersectBox(box: Box, quat: Quaternion, position: Vec3, body: Body, reportedShape: Shape): void;
    _intersectPlane(shape: Plane, quat: Quaternion, position: Vec3, body: Body, reportedShape: Shape): void;
    /**
     * Get the world AABB of the ray.
     */
    getAABB(aabb: AABB): void;
    _intersectHeightfield(shape: Heightfield, quat: Quaternion, position: Vec3, body: Body, reportedShape: Shape): void;
    _intersectSphere(sphere: Sphere, quat: Quaternion, position: Vec3, body: Body, reportedShape: Shape): void;
    _intersectConvex(shape: ConvexPolyhedron, quat: Quaternion, position: Vec3, body: Body, reportedShape: Shape, options?: {
        faceList: number[];
    }): void;
    /**
     * @todo Optimize by transforming the world to local space first.
     * @todo Use Octree lookup
     */
    _intersectTrimesh(mesh: Trimesh, quat: Quaternion, position: Vec3, body: Body, reportedShape: Shape, options?: {
        faceList?: any[];
    }): void;
    /**
     * @return True if the intersections should continue
     */
    private reportIntersection;
    /**
     * As per "Barycentric Technique" as named
     * {@link https://www.blackpawn.com/texts/pointinpoly/default.html here} but without the division
     */
    static pointInTriangle(p: Vec3, a: Vec3, b: Vec3, c: Vec3): boolean;
}

/**
 * Axis aligned bounding box class.
 */
declare class AABB {
    /**
     * The lower bound of the bounding box
     */
    lowerBound: Vec3;
    /**
     * The upper bound of the bounding box
     */
    upperBound: Vec3;
    constructor(options?: {
        /**
         * The lower bound of the bounding box
         */
        upperBound?: Vec3;
        /**
         * The upper bound of the bounding box
         */
        lowerBound?: Vec3;
    });
    /**
     * Set the AABB bounds from a set of points.
     * @param points An array of Vec3's.
     * @return The self object
     */
    setFromPoints(points: Vec3[], position?: Vec3, quaternion?: Quaternion, skinSize?: number): AABB;
    /**
     * Copy bounds from an AABB to this AABB
     * @param aabb Source to copy from
     * @return The this object, for chainability
     */
    copy(aabb: AABB): AABB;
    /**
     * Clone an AABB
     */
    clone(): AABB;
    /**
     * Extend this AABB so that it covers the given AABB too.
     */
    extend(aabb: AABB): void;
    /**
     * Returns true if the given AABB overlaps this AABB.
     */
    overlaps(aabb: AABB): boolean;
    volume(): number;
    /**
     * Returns true if the given AABB is fully contained in this AABB.
     */
    contains(aabb: AABB): boolean;
    getCorners(a: Vec3, b: Vec3, c: Vec3, d: Vec3, e: Vec3, f: Vec3, g: Vec3, h: Vec3): void;
    /**
     * Get the representation of an AABB in another frame.
     * @return The "target" AABB object.
     */
    toLocalFrame(frame: Transform, target: AABB): AABB;
    /**
     * Get the representation of an AABB in the global frame.
     * @return The "target" AABB object.
     */
    toWorldFrame(frame: Transform, target: AABB): AABB;
    /**
     * Check if the AABB is hit by a ray.
     */
    overlapsRay(ray: Ray): boolean;
}

/**
 * BODY_TYPES
 */
declare const BODY_TYPES: {
    /** DYNAMIC */
    readonly DYNAMIC: 1;
    /** STATIC */
    readonly STATIC: 2;
    /** KINEMATIC */
    readonly KINEMATIC: 4;
};
/**
 * BodyType
 */
declare type BodyType = typeof BODY_TYPES[keyof typeof BODY_TYPES];
/**
 * BODY_SLEEP_STATES
 */
declare const BODY_SLEEP_STATES: {
    /** AWAKE */
    readonly AWAKE: 0;
    /** SLEEPY */
    readonly SLEEPY: 1;
    /** SLEEPING */
    readonly SLEEPING: 2;
};
/**
 * BodySleepState
 */
declare type BodySleepState = typeof BODY_SLEEP_STATES[keyof typeof BODY_SLEEP_STATES];
declare type BodyOptions = ConstructorParameters<typeof Body>[0];
/**
 * Base class for all body types.
 * @example
 *     const shape = new CANNON.Sphere(1)
 *     const body = new CANNON.Body({
 *       mass: 1,
 *       shape,
 *     })
 *     world.addBody(body)
 */
declare class Body extends EventTarget {
    static idCounter: number;
    /**
     * Dispatched after two bodies collide. This event is dispatched on each
     * of the two bodies involved in the collision.
     * @event collide
     * @param body The body that was involved in the collision.
     * @param contact The details of the collision.
     */
    static COLLIDE_EVENT_NAME: string;
    /**
     * A dynamic body is fully simulated. Can be moved manually by the user, but normally they move according to forces. A dynamic body can collide with all body types. A dynamic body always has finite, non-zero mass.
     */
    static DYNAMIC: 1;
    /**
     * A static body does not move during simulation and behaves as if it has infinite mass. Static bodies can be moved manually by setting the position of the body. The velocity of a static body is always zero. Static bodies do not collide with other static or kinematic bodies.
     */
    static STATIC: 2;
    /**
     * A kinematic body moves under simulation according to its velocity. They do not respond to forces. They can be moved manually, but normally a kinematic body is moved by setting its velocity. A kinematic body behaves as if it has infinite mass. Kinematic bodies do not collide with other static or kinematic bodies.
     */
    static KINEMATIC: 4;
    /**
     * AWAKE
     */
    static AWAKE: 0;
    /**
     * SLEEPY
     */
    static SLEEPY: 1;
    /**
     * SLEEPING
     */
    static SLEEPING: 2;
    /**
     * Dispatched after a sleeping body has woken up.
     * @event wakeup
     */
    static wakeupEvent: {
        type: string;
    };
    /**
     * Dispatched after a body has gone in to the sleepy state.
     * @event sleepy
     */
    static sleepyEvent: {
        type: string;
    };
    /**
     * Dispatched after a body has fallen asleep.
     * @event sleep
     */
    static sleepEvent: {
        type: string;
    };
    /**
     * Identifier of the body.
     */
    id: number;
    /**
     * Position of body in World.bodies. Updated by World and used in ArrayCollisionMatrix.
     */
    index: number;
    /**
     * Reference to the world the body is living in.
     */
    world: World | null;
    vlambda: Vec3;
    /**
     * The collision group the body belongs to.
     * @default 1
     */
    collisionFilterGroup: number;
    /**
     * The collision group the body can collide with.
     * @default -1
     */
    collisionFilterMask: number;
    /**
     * Whether to produce contact forces when in contact with other bodies. Note that contacts will be generated, but they will be disabled - i.e. "collide" events will be raised, but forces will not be altered.
     */
    collisionResponse: boolean;
    /**
     * World space position of the body.
     */
    position: Vec3;
    previousPosition: Vec3;
    /**
     * Interpolated position of the body.
     */
    interpolatedPosition: Vec3;
    /**
     * Initial position of the body.
     */
    initPosition: Vec3;
    /**
     * World space velocity of the body.
     */
    velocity: Vec3;
    /**
     * Initial velocity of the body.
     */
    initVelocity: Vec3;
    /**
     * Linear force on the body in world space.
     */
    force: Vec3;
    /**
     * The mass of the body.
     * @default 0
     */
    mass: number;
    invMass: number;
    /**
     * The physics material of the body. It defines the body interaction with other bodies.
     */
    material: Material | null;
    /**
     * How much to damp the body velocity each step. It can go from 0 to 1.
     * @default 0.01
     */
    linearDamping: number;
    /**
     * One of: `Body.DYNAMIC`, `Body.STATIC` and `Body.KINEMATIC`.
     */
    type: BodyType;
    /**
     * If true, the body will automatically fall to sleep.
     * @default true
     */
    allowSleep: boolean;
    /**
     * Current sleep state.
     */
    sleepState: BodySleepState;
    /**
     * If the speed (the norm of the velocity) is smaller than this value, the body is considered sleepy.
     * @default 0.1
     */
    sleepSpeedLimit: number;
    /**
     * If the body has been sleepy for this sleepTimeLimit seconds, it is considered sleeping.
     * @default 1
     */
    sleepTimeLimit: number;
    timeLastSleepy: number;
    wakeUpAfterNarrowphase: boolean;
    /**
     * World space rotational force on the body, around center of mass.
     */
    torque: Vec3;
    /**
     * World space orientation of the body.
     */
    quaternion: Quaternion;
    /**
     * Initial quaternion of the body.
     */
    initQuaternion: Quaternion;
    previousQuaternion: Quaternion;
    /**
     * Interpolated orientation of the body.
     */
    interpolatedQuaternion: Quaternion;
    /**
     * Angular velocity of the body, in world space. Think of the angular velocity as a vector, which the body rotates around. The length of this vector determines how fast (in radians per second) the body rotates.
     */
    angularVelocity: Vec3;
    /**
     * Initial angular velocity of the body.
     */
    initAngularVelocity: Vec3;
    /**
     * List of Shapes that have been added to the body.
     */
    shapes: Shape[];
    /**
     * Position of each Shape in the body, given in local Body space.
     */
    shapeOffsets: Vec3[];
    /**
     * Orientation of each Shape, given in local Body space.
     */
    shapeOrientations: Quaternion[];
    /**
     * The inertia of the body: its principal moments, about the axes of {@link inertiaRotation} in the body frame.
     */
    inertia: Vec3;
    /**
     * The rotation of the inertia's principal axes in the body frame (identity when they are the body's axes, as for a
     * single shape at the body's origin without a rotation). Set by {@link updateMassProperties}.
     */
    inertiaRotation: Quaternion;
    /**
     * The centre of mass in the body frame (the shapes' masses by their volumes), as {@link updateMassProperties} found
     * it. The body still turns about its origin (`position`): {@link alignCenterOfMass} moves the origin there.
     */
    centerOfMass: Vec3;
    /**
     * How far {@link alignCenterOfMass} moved the body's origin, in the frame the shapes were given in: a point given in
     * that frame is at `point - centerOfMassOffset` in the body frame now.
     */
    centerOfMassOffset: Vec3;
    invInertia: Vec3;
    invInertiaWorld: Mat3;
    invMassSolve: number;
    invInertiaSolve: Vec3;
    invInertiaWorldSolve: Mat3;
    /**
     * Set to true if you don't want the body to rotate. Make sure to run .updateMassProperties() if you change this after the body creation.
     * @default false
     */
    fixedRotation: boolean;
    /**
     * How much to damp the body angular velocity each step. It can go from 0 to 1.
     * @default 0.01
     */
    angularDamping: number;
    /**
     * Use this property to limit the motion along any world axis. (1,1,1) will allow motion along all axes while (0,0,0) allows none.
     */
    linearFactor: Vec3;
    /**
     * Use this property to limit the rotational motion along any world axis. (1,1,1) will allow rotation along all axes while (0,0,0) allows none.
     */
    angularFactor: Vec3;
    /**
     * World space bounding box of the body and its shapes.
     */
    aabb: AABB;
    /**
     * Indicates if the AABB needs to be updated before use.
     */
    aabbNeedsUpdate: boolean;
    /**
     * Total bounding radius of the Body including its shapes, relative to body.position.
     */
    boundingRadius: number;
    wlambda: Vec3;
    /**
     * When true the body behaves like a trigger. It does not collide
     * with other bodies but collision events are still triggered.
     * @default false
     */
    isTrigger: boolean;
    constructor(options?: {
        /**
         * The collision group the body belongs to.
         * @default 1
         */
        collisionFilterGroup?: number;
        /**
         * The collision group the body can collide with.
         * @default -1
         */
        collisionFilterMask?: number;
        /**
         * Whether to produce contact forces when in contact with other bodies. Note that contacts will be generated, but they will be disabled - i.e. "collide" events will be raised, but forces will not be altered.
         */
        collisionResponse?: boolean;
        /**
         * World space position of the body.
         */
        position?: Vec3;
        /**
         * World space velocity of the body.
         */
        velocity?: Vec3;
        /**
         * The mass of the body.
         * @default 0
         */
        mass?: number;
        /**
         * The physics material of the body. It defines the body interaction with other bodies.
         */
        material?: Material;
        /**
         * How much to damp the body velocity each step. It can go from 0 to 1.
         * @default 0.01
         */
        linearDamping?: number;
        /**
         * One of: `Body.DYNAMIC`, `Body.STATIC` and `Body.KINEMATIC`.
         */
        type?: BodyType;
        /**
         * If true, the body will automatically fall to sleep.
         * @default true
         */
        allowSleep?: boolean;
        /**
         * If the speed (the norm of the velocity) is smaller than this value, the body is considered sleepy.
         * @default 0.1
         */
        sleepSpeedLimit?: number;
        /**
         * If the body has been sleepy for this sleepTimeLimit seconds, it is considered sleeping.
         * @default 1
         */
        sleepTimeLimit?: number;
        /**
         * World space orientation of the body.
         */
        quaternion?: Quaternion;
        /**
         * Angular velocity of the body, in world space. Think of the angular velocity as a vector, which the body rotates around. The length of this vector determines how fast (in radians per second) the body rotates.
         */
        angularVelocity?: Vec3;
        /**
         * Set to true if you don't want the body to rotate. Make sure to run .updateMassProperties() if you change this after the body creation.
         * @default false
         */
        fixedRotation?: boolean;
        /**
         * How much to damp the body angular velocity each step. It can go from 0 to 1.
         * @default 0.01
         */
        angularDamping?: number;
        /**
         * Use this property to limit the motion along any world axis. (1,1,1) will allow motion along all axes while (0,0,0) allows none.
         */
        linearFactor?: Vec3;
        /**
         * Use this property to limit the rotational motion along any world axis. (1,1,1) will allow rotation along all axes while (0,0,0) allows none.
         */
        angularFactor?: Vec3;
        /**
         * Add a Shape to the body.
         */
        shape?: Shape;
        /**
         * When true the body behaves like a trigger. It does not collide
         * with other bodies but collision events are still triggered.
         * @default false
         */
        isTrigger?: boolean;
    });
    /**
     * Wake the body up.
     */
    wakeUp(): void;
    /**
     * Force body sleep
     */
    sleep(): void;
    /**
     * Called every timestep to update internal sleep timer and change sleep state if needed.
     * @param time The world time in seconds
     */
    sleepTick(time: number): void;
    /**
     * If the body is sleeping, it should be immovable / have infinite mass during solve. We solve it by having a separate "solve mass".
     */
    updateSolveMassProperties(): void;
    /**
     * Convert a world point to local body frame.
     */
    pointToLocalFrame(worldPoint: Vec3, result?: Vec3): Vec3;
    /**
     * Convert a world vector to local body frame.
     */
    vectorToLocalFrame(worldVector: Vec3, result?: Vec3): Vec3;
    /**
     * Convert a local body point to world frame.
     */
    pointToWorldFrame(localPoint: Vec3, result?: Vec3): Vec3;
    /**
     * Convert a local body point to world frame.
     */
    vectorToWorldFrame(localVector: Vec3, result?: Vec3): Vec3;
    /**
     * Add a shape to the body with a local offset and orientation.
     * @return The body object, for chainability.
     */
    addShape(shape: Shape, _offset?: Vec3, _orientation?: Quaternion): Body;
    /**
     * Remove a shape from the body.
     * @return The body object, for chainability.
     */
    removeShape(shape: Shape): Body;
    /**
     * Update the bounding radius of the body. Should be done if any of the shapes are changed.
     */
    updateBoundingRadius(): void;
    /**
     * Updates the .aabb
     */
    updateAABB(): void;
    /**
     * Update `.inertiaWorld` and `.invInertiaWorld`
     */
    updateInertiaWorld(force?: boolean): void;
    /**
     * Apply force to a point of the body. This could for example be a point on the Body surface.
     * Applying force this way will add to Body.force and Body.torque.
     * @param force The amount of force to add.
     * @param relativePoint A point relative to the center of mass to apply the force on.
     */
    applyForce(force: Vec3, relativePoint?: Vec3): void;
    /**
     * Apply force to a local point in the body.
     * @param force The force vector to apply, defined locally in the body frame.
     * @param localPoint A local point in the body to apply the force on.
     */
    applyLocalForce(localForce: Vec3, localPoint?: Vec3): void;
    /**
     * Apply torque to the body.
     * @param torque The amount of torque to add.
     */
    applyTorque(torque: Vec3): void;
    /**
     * Apply impulse to a point of the body. This could for example be a point on the Body surface.
     * An impulse is a force added to a body during a short period of time (impulse = force * time).
     * Impulses will be added to Body.velocity and Body.angularVelocity.
     * @param impulse The amount of impulse to add.
     * @param relativePoint A point relative to the center of mass to apply the force on.
     */
    applyImpulse(impulse: Vec3, relativePoint?: Vec3): void;
    /**
     * Apply locally-defined impulse to a local point in the body.
     * @param force The force vector to apply, defined locally in the body frame.
     * @param localPoint A local point in the body to apply the force on.
     */
    applyLocalImpulse(localImpulse: Vec3, localPoint?: Vec3): void;
    /**
     * Should be called whenever you change the body shape or mass.
     *
     * The inertia comes from the shapes: the mass is shared by their volumes (equally when they have none, particles),
     * each shape's own inertia turned by its orientation and moved to the body's origin (the parallel axis theorem), and
     * the sum diagonalized: {@link inertia} holds the principal moments, {@link inertiaRotation} their axes. As Bullet's
     * btCompoundShape.calculatePrincipalAxisTransform, about the body's origin (the point the body turns about here) in
     * place of the centre of mass: call {@link alignCenterOfMass} to put the origin there. {@link centerOfMass} is set too.
     * A body with a shape of no finite volume (a plane, a heightfield) gets the old approximation: a box of the body's
     * world bounding box, no principal axes.
     */
    updateMassProperties(): void;
    /**
     * The centre of mass, the principal moments and their axes from the shapes (see {@link updateMassProperties}) into
     * {@link centerOfMass}, {@link inertia} and {@link inertiaRotation}. False (nothing written) without shapes, or with
     * a shape whose volume is not finite or not known.
     */
    shapeMassProperties(): boolean;
    /**
     * Moves the body's origin to its centre of mass, so it turns about it (cannon-es turns a body about its origin): the
     * shapes' offsets move the other way, the position (and the previous, interpolated and initial ones), the velocity
     * (the new origin's, with the spin) and the torque so far (about the new origin) follow, so nothing moves in the world.
     * The pivots of the world's constraints on the body (`pivotA` / `pivotB`: point to point, hinge, lock, cone twist)
     * move with the shapes; a `Spring`'s local anchors and a `RaycastVehicle`'s `chassisConnectionPointLocal` are the
     * caller's to move (subtract the move returned). A `DistanceConstraint` holds the distance between the bodies'
     * origins, the centre of mass after this. {@link centerOfMassOffset} adds up the moves; the inertia is about the centre
     * of mass afterwards. Call it again after the shapes change (a shape added later is given in the body frame now:
     * subtract `centerOfMassOffset` from an offset in the old frame).
     * @return The move, in the body frame before it: exactly zero when the origin is there already (within 1e-12 of the
     * body's size: what is left of an earlier move).
     */
    alignCenterOfMass(target?: Vec3): Vec3;
    /**
     * Get world velocity of a point in the body.
     * @param worldPoint
     * @param result
     * @return The result vector.
     */
    getVelocityAtWorldPoint(worldPoint: Vec3, result: Vec3): Vec3;
    /**
     * Move the body forward in time.
     * @param dt Time step
     * @param quatNormalize Set to true to normalize the body quaternion
     * @param quatNormalizeFast If the quaternion should be normalized using "fast" quaternion normalization
     */
    integrate(dt: number, quatNormalize: boolean, quatNormalizeFast: boolean): void;
}

/**
 * Records what objects are colliding with each other
 */
declare class ObjectCollisionMatrix {
    /**
     * The matrix storage.
     */
    matrix: Record<string, boolean>;
    /**
     * @todo Remove useless constructor
     */
    constructor();
    /**
     * get
     */
    get(bi: Body, bj: Body): boolean;
    /**
     * set
     */
    set(bi: Body, bj: Body, value: boolean): void;
    /**
     * Empty the matrix
     */
    reset(): void;
    /**
     * Set max number of objects
     */
    setNumObjects(n: number): void;
}

/**
 * Axis aligned uniform grid broadphase.
 * @todo Needs support for more than just planes and spheres.
 */
declare class GridBroadphase extends Broadphase {
    /**
     * Number of boxes along x
     */
    nx: number;
    /**
     * Number of boxes along y
     */
    ny: number;
    /**
     * Number of boxes along z
     */
    nz: number;
    /**
     * aabbMin
     */
    aabbMin: Vec3;
    /**
     * aabbMax
     */
    aabbMax: Vec3;
    /**
     * bins
     */
    bins: Body[][];
    /**
     * binLengths
     */
    binLengths: number[];
    /**
     * @param nx Number of boxes along x.
     * @param ny Number of boxes along y.
     * @param nz Number of boxes along z.
     */
    constructor(aabbMin?: Vec3, aabbMax?: Vec3, nx?: number, ny?: number, nz?: number);
    /**
     * Get all the collision pairs in the physics world
     */
    collisionPairs(world: World, pairs1: Body[], pairs2: Body[]): void;
}

/**
 * Naive broadphase implementation, used in lack of better ones.
 *
 * The naive broadphase looks at all possible pairs without restriction, therefore it has complexity N^2 _(which is bad)_
 */
declare class NaiveBroadphase extends Broadphase {
    /**
     * @todo Remove useless constructor
     */
    constructor();
    /**
     * Get all the collision pairs in the physics world
     */
    collisionPairs(world: World, pairs1: Body[], pairs2: Body[]): void;
    /**
     * Returns all the bodies within an AABB.
     * @param result An array to store resulting bodies in.
     */
    aabbQuery(world: World, aabb: AABB, result?: Body[]): Body[];
}

/**
 * Sweep and prune broadphase along one axis.
 */
declare class SAPBroadphase extends Broadphase {
    /**
     * List of bodies currently in the broadphase.
     */
    axisList: Body[];
    /**
     * The world to search in.
     */
    world: World | null;
    /**
     * Axis to sort the bodies along.
     * Set to 0 for x axis, and 1 for y axis.
     * For best performance, pick the axis where bodies are most distributed.
     */
    axisIndex: 0 | 1 | 2;
    private _addBodyHandler;
    private _removeBodyHandler;
    /**
     * Check if the bounds of two bodies overlap, along the given SAP axis.
     */
    static checkBounds(bi: Body, bj: Body, axisIndex: 0 | 1 | 2): boolean;
    /**
     * insertionSortX
     */
    static insertionSortX(a: Body[]): Body[];
    /**
     * insertionSortY
     */
    static insertionSortY(a: Body[]): Body[];
    /**
     * insertionSortZ
     */
    static insertionSortZ(a: Body[]): Body[];
    constructor(world: World);
    /**
     * Change the world
     */
    setWorld(world: World): void;
    /**
     * Collect all collision pairs
     */
    collisionPairs(world: World, p1: Body[], p2: Body[]): void;
    sortList(): void;
    /**
     * Computes the variance of the body positions and estimates the best axis to use.
     * Will automatically set property `axisIndex`.
     */
    autoDetectAxis(): void;
    /**
     * Returns all the bodies within an AABB.
     * @param result An array to store resulting bodies in.
     */
    aabbQuery(world: World, aabb: AABB, result?: Body[]): Body[];
}

/**
 * Connects two bodies at given offset points.
 * @example
 *     const bodyA = new Body({ mass: 1 })
 *     const bodyB = new Body({ mass: 1 })
 *     bodyA.position.set(-1, 0, 0)
 *     bodyB.position.set(1, 0, 0)
 *     bodyA.addShape(shapeA)
 *     bodyB.addShape(shapeB)
 *     world.addBody(bodyA)
 *     world.addBody(bodyB)
 *     const localPivotA = new Vec3(1, 0, 0)
 *     const localPivotB = new Vec3(-1, 0, 0)
 *     const constraint = new PointToPointConstraint(bodyA, localPivotA, bodyB, localPivotB)
 *     world.addConstraint(constraint)
 */
declare class PointToPointConstraint extends Constraint {
    /**
     * Pivot, defined locally in bodyA.
     */
    pivotA: Vec3;
    /**
     * Pivot, defined locally in bodyB.
     */
    pivotB: Vec3;
    equationX: ContactEquation;
    equationY: ContactEquation;
    equationZ: ContactEquation;
    /**
     * @param pivotA The point relative to the center of mass of bodyA which bodyA is constrained to.
     * @param bodyB Body that will be constrained in a similar way to the same point as bodyA. We will therefore get a link between bodyA and bodyB. If not specified, bodyA will be constrained to a static point.
     * @param pivotB The point relative to the center of mass of bodyB which bodyB is constrained to.
     * @param maxForce The maximum force that should be applied to constrain the bodies.
     */
    constructor(bodyA: Body, pivotA: Vec3 | undefined, bodyB: Body, pivotB?: Vec3, maxForce?: number);
    update(): void;
}

/**
 * Cone equation. Works to keep the given body world vectors aligned, or tilted within a given angle from each other.
 */
declare class ConeEquation extends Equation {
    /**
     * Local axis in A
     */
    axisA: Vec3;
    /**
     * Local axis in B
     */
    axisB: Vec3;
    /**
     * The "cone angle" to keep
     */
    angle: number;
    constructor(bodyA: Body, bodyB: Body, options?: {
        /**
         * @default 1e6
         */
        maxForce?: number;
        axisA?: Vec3;
        axisB?: Vec3;
        angle?: number;
    });
    computeB(h: number): number;
}

declare type RotationalEquationOptions = ConstructorParameters<typeof RotationalEquation>[2];
/**
 * Rotational constraint. Works to keep the local vectors orthogonal to each other in world space.
 */
declare class RotationalEquation extends Equation {
    /**
     * World oriented rotational axis.
     */
    axisA: Vec3;
    /**
     * World oriented rotational axis.
     */
    axisB: Vec3;
    /**
     * maxAngle
     */
    maxAngle: number;
    constructor(bodyA: Body, bodyB: Body, options?: {
        /**
         * World oriented rotational axis.
         */
        axisA?: Vec3;
        /**
         * World oriented rotational axis.
         */
        axisB?: Vec3;
        /**
         * maxAngle
         */
        maxAngle?: number;
        /**
         * @default 1e6
         */
        maxForce?: number;
    });
    computeB(h: number): number;
}

declare type ConeTwistConstraintOptions = ConstructorParameters<typeof ConeTwistConstraint>[2];
/**
 * A Cone Twist constraint, useful for ragdolls.
 */
declare class ConeTwistConstraint extends PointToPointConstraint {
    /**
     * The axis direction for the constraint of the body A.
     */
    axisA: Vec3;
    /**
     * The axis direction for the constraint of the body B.
     */
    axisB: Vec3;
    /**
     * The aperture angle of the cone.
     */
    angle: number;
    /**
     * The twist angle of the joint.
     */
    twistAngle: number;
    coneEquation: ConeEquation;
    twistEquation: RotationalEquation;
    constructor(bodyA: Body, bodyB: Body, options?: {
        /**
         * The pivot point for bodyA.
         */
        pivotA?: Vec3;
        /**
         * The pivot point for bodyB.
         */
        pivotB?: Vec3;
        /**
         * The axis direction for the constraint of the body A.
         */
        axisA?: Vec3;
        /**
         * The axis direction for the constraint of the body B.
         */
        axisB?: Vec3;
        /**
         * The aperture angle of the cone.
         * @default 0
         */
        angle?: number;
        /**
         * The twist angle of the joint.
         * @default 0
         */
        twistAngle?: number;
        /**
         * The maximum force that should be applied to constrain the bodies.
         * @default 1e6
         */
        maxForce?: number;
        /**
         * Wether to collide the connected bodies or not.
         * @default false
         */
        collideConnected?: boolean;
    });
    update(): void;
}

/**
 * Constrains two bodies to be at a constant distance from each others center of mass.
 */
declare class DistanceConstraint extends Constraint {
    /**
     * The distance to keep. If undefined, it will be set to the current distance between bodyA and bodyB
     */
    distance: number;
    distanceEquation: ContactEquation;
    /**
     * @param distance The distance to keep. If undefined, it will be set to the current distance between bodyA and bodyB.
     * @param maxForce The maximum force that should be applied to constrain the bodies.
     */
    constructor(bodyA: Body, bodyB: Body, distance?: number, maxForce?: number);
    /**
     * update
     */
    update(): void;
}

/**
 * Rotational motor constraint. Tries to keep the relative angular velocity of the bodies to a given value.
 */
declare class RotationalMotorEquation extends Equation {
    /**
     * World oriented rotational axis.
     */
    axisA: Vec3;
    /**
     * World oriented rotational axis.
     */
    axisB: Vec3;
    /**
     * Motor velocity.
     */
    targetVelocity: number;
    constructor(bodyA: Body, bodyB: Body, maxForce?: number);
    computeB(h: number): number;
}

declare type LockConstraintOptions = ConstructorParameters<typeof LockConstraint>[2];
/**
 * Lock constraint. Will remove all degrees of freedom between the bodies.
 */
declare class LockConstraint extends PointToPointConstraint {
    xA: Vec3;
    xB: Vec3;
    yA: Vec3;
    yB: Vec3;
    zA: Vec3;
    zB: Vec3;
    rotationalEquation1: RotationalEquation;
    rotationalEquation2: RotationalEquation;
    rotationalEquation3: RotationalEquation;
    motorEquation?: RotationalMotorEquation;
    constructor(bodyA: Body, bodyB: Body, options?: {
        /**
         * The maximum force that should be applied to constrain the bodies.
         * @default 1e6
         */
        maxForce?: number;
    });
    /**
     * update
     */
    update(): void;
}

declare type HingeConstraintOptions = ConstructorParameters<typeof HingeConstraint>[2];
/**
 * Hinge constraint. Think of it as a door hinge. It tries to keep the door in the correct place and with the correct orientation.
 */
declare class HingeConstraint extends PointToPointConstraint {
    /**
     * Rotation axis, defined locally in bodyA.
     */
    axisA: Vec3;
    /**
     * Rotation axis, defined locally in bodyB.
     */
    axisB: Vec3;
    rotationalEquation1: RotationalEquation;
    rotationalEquation2: RotationalEquation;
    motorEquation: RotationalMotorEquation;
    constructor(bodyA: Body, bodyB: Body, options?: {
        /**
         * A point defined locally in bodyA. This defines the offset of axisA.
         */
        pivotA?: Vec3;
        /**
         * A point defined locally in bodyB. This defines the offset of axisB.
         */
        pivotB?: Vec3;
        /**
         * An axis that bodyA can rotate around, defined locally in bodyA.
         */
        axisA?: Vec3;
        /**
         * An axis that bodyB can rotate around, defined locally in bodyB.
         */
        axisB?: Vec3;
        /**
         * Wheter to collide the connected bodies or not.
         * @default false
         */
        collideConnected?: boolean;
        /**
         * The maximum force that should be applied to constrain the bodies.
         * @default 1e6
         */
        maxForce?: number;
    });
    /**
     * enableMotor
     */
    enableMotor(): void;
    /**
     * disableMotor
     */
    disableMotor(): void;
    /**
     * setMotorSpeed
     */
    setMotorSpeed(speed: number): void;
    /**
     * setMotorMaxForce
     */
    setMotorMaxForce(maxForce: number): void;
    /**
     * update
     */
    update(): void;
}

declare type SpringOptions = ConstructorParameters<typeof Spring>[2];
/**
 * A spring, connecting two bodies.
 * @example
 *     const spring = new Spring(boxBody, sphereBody, {
 *       restLength: 0,
 *       stiffness: 50,
 *       damping: 1,
 *     })
 *
 *     // Compute the force after each step
 *     world.addEventListener('postStep', (event) => {
 *       spring.applyForce()
 *     })
 */
declare class Spring {
    /**
     * Rest length of the spring. A number > 0.
     * @default 1
     */
    restLength: number;
    /**
     * Stiffness of the spring. A number >= 0.
     * @default 100
     */
    stiffness: number;
    /**
     * Damping of the spring. A number >= 0.
     * @default 1
     */
    damping: number;
    /**
     * First connected body.
     */
    bodyA: Body;
    /**
     * Second connected body.
     */
    bodyB: Body;
    /**
     * Anchor for bodyA in local bodyA coordinates.
     * Where to hook the spring to body A, in local body coordinates.
     * @default new Vec3()
     */
    localAnchorA: Vec3;
    /**
     * Anchor for bodyB in local bodyB coordinates.
     * Where to hook the spring to body B, in local body coordinates.
     * @default new Vec3()
     */
    localAnchorB: Vec3;
    constructor(bodyA: Body, bodyB: Body, options?: {
        /**
         * Rest length of the spring. A number > 0.
         * @default 1
         */
        restLength?: number;
        /**
         * Stiffness of the spring. A number >= 0.
         * @default 100
         */
        stiffness?: number;
        /**
         * Damping of the spring. A number >= 0.
         * @default 1
         */
        damping?: number;
        /**
         * Anchor for bodyA in local bodyA coordinates.
         * Where to hook the spring to body A, in local body coordinates.
         * @default new Vec3()
         */
        localAnchorA?: Vec3;
        /**
         * Anchor for bodyB in local bodyB coordinates.
         * Where to hook the spring to body B, in local body coordinates.
         * @default new Vec3()
         */
        localAnchorB?: Vec3;
        /**
         * Where to hook the spring to body A, in world coordinates.
         */
        worldAnchorA?: Vec3;
        /**
         * Where to hook the spring to body B, in world coordinates.
         */
        worldAnchorB?: Vec3;
    });
    /**
     * Set the anchor point on body A, using world coordinates.
     */
    setWorldAnchorA(worldAnchorA: Vec3): void;
    /**
     * Set the anchor point on body B, using world coordinates.
     */
    setWorldAnchorB(worldAnchorB: Vec3): void;
    /**
     * Get the anchor point on body A, in world coordinates.
     * @param result The vector to store the result in.
     */
    getWorldAnchorA(result: Vec3): void;
    /**
     * Get the anchor point on body B, in world coordinates.
     * @param result The vector to store the result in.
     */
    getWorldAnchorB(result: Vec3): void;
    /**
     * Apply the spring force to the connected bodies.
     */
    applyForce(): void;
}

declare type WheelInfoOptions = ConstructorParameters<typeof WheelInfo>[0];
declare type WheelRaycastResult = RaycastResult & Partial<{
    suspensionLength: number;
    directionWorld: Vec3;
    groundObject: number;
}>;
/**
 * WheelInfo
 */
declare class WheelInfo {
    /**
     * Max travel distance of the suspension, in meters.
     * @default 1
     */
    maxSuspensionTravel: number;
    /**
     * Speed to apply to the wheel rotation when the wheel is sliding.
     * @default -0.1
     */
    customSlidingRotationalSpeed: number;
    /**
     * If the customSlidingRotationalSpeed should be used.
     * @default false
     */
    useCustomSlidingRotationalSpeed: boolean;
    /**
     * sliding
     */
    sliding: boolean;
    /**
     * Connection point, defined locally in the chassis body frame.
     */
    chassisConnectionPointLocal: Vec3;
    /**
     * chassisConnectionPointWorld
     */
    chassisConnectionPointWorld: Vec3;
    /**
     * directionLocal
     */
    directionLocal: Vec3;
    /**
     * directionWorld
     */
    directionWorld: Vec3;
    /**
     * axleLocal
     */
    axleLocal: Vec3;
    /**
     * axleWorld
     */
    axleWorld: Vec3;
    /**
     * suspensionRestLength
     * @default 1
     */
    suspensionRestLength: number;
    /**
     * suspensionMaxLength
     * @default 2
     */
    suspensionMaxLength: number;
    /**
     * radius
     * @default 1
     */
    radius: number;
    /**
     * suspensionStiffness
     * @default 100
     */
    suspensionStiffness: number;
    /**
     * dampingCompression
     * @default 10
     */
    dampingCompression: number;
    /**
     * dampingRelaxation
     * @default 10
     */
    dampingRelaxation: number;
    /**
     * frictionSlip
     * @default 10.5
     */
    frictionSlip: number;
    /** forwardAcceleration */
    forwardAcceleration: number;
    /** sideAcceleration */
    sideAcceleration: number;
    /**
     * steering
     * @default 0
     */
    steering: number;
    /**
     * Rotation value, in radians.
     * @default 0
     */
    rotation: number;
    /**
     * deltaRotation
     * @default 0
     */
    deltaRotation: number;
    /**
     * rollInfluence
     * @default 0.01
     */
    rollInfluence: number;
    /**
     * maxSuspensionForce
     */
    maxSuspensionForce: number;
    /**
     * engineForce
     */
    engineForce: number;
    /**
     * brake
     */
    brake: number;
    /**
     * isFrontWheel
     * @default true
     */
    isFrontWheel: boolean;
    /**
     * clippedInvContactDotSuspension
     * @default 1
     */
    clippedInvContactDotSuspension: number;
    /**
     * suspensionRelativeVelocity
     * @default 0
     */
    suspensionRelativeVelocity: number;
    /**
     * suspensionForce
     * @default 0
     */
    suspensionForce: number;
    /**
     * slipInfo
     */
    slipInfo: number;
    /**
     * skidInfo
     * @default 0
     */
    skidInfo: number;
    /**
     * suspensionLength
     * @default 0
     */
    suspensionLength: number;
    /**
     * sideImpulse
     */
    sideImpulse: number;
    /**
     * forwardImpulse
     */
    forwardImpulse: number;
    /**
     * The result from raycasting.
     */
    raycastResult: WheelRaycastResult;
    /**
     * Wheel world transform.
     */
    worldTransform: Transform;
    /**
     * isInContact
     */
    isInContact: boolean;
    constructor(options?: {
        /**
         * Connection point, defined locally in the chassis body frame.
         */
        chassisConnectionPointLocal?: Vec3;
        /**
         * chassisConnectionPointWorld
         */
        chassisConnectionPointWorld?: Vec3;
        /**
         * directionLocal
         */
        directionLocal?: Vec3;
        /**
         * directionWorld
         */
        directionWorld?: Vec3;
        /**
         * axleLocal
         */
        axleLocal?: Vec3;
        /**
         * axleWorld
         */
        axleWorld?: Vec3;
        /**
         * suspensionRestLength
         * @default 1
         */
        suspensionRestLength?: number;
        /**
         * suspensionMaxLength
         * @default 2
         */
        suspensionMaxLength?: number;
        /**
         * radius
         * @default 1
         */
        radius?: number;
        /**
         * suspensionStiffness
         * @default 100
         */
        suspensionStiffness?: number;
        /**
         * dampingCompression
         * @default 10
         */
        dampingCompression?: number;
        /**
         * dampingRelaxation
         * @default 10
         */
        dampingRelaxation?: number;
        /**
         * frictionSlip
         * @default 10.5
         */
        frictionSlip?: number;
        /** forwardAcceleration */
        forwardAcceleration?: number;
        /** sideAcceleration */
        sideAcceleration?: number;
        /**
         * steering
         * @default 0
         */
        steering?: number;
        /**
         * Rotation value, in radians.
         * @default 0
         */
        rotation?: number;
        /**
         * deltaRotation
         * @default 0
         */
        deltaRotation?: number;
        /**
         * rollInfluence
         * @default 0.01
         */
        rollInfluence?: number;
        /**
         * maxSuspensionForce
         */
        maxSuspensionForce?: number;
        /**
         * isFrontWheel
         * @default true
         */
        isFrontWheel?: boolean;
        /**
         * clippedInvContactDotSuspension
         * @default 1
         */
        clippedInvContactDotSuspension?: number;
        /**
         * suspensionRelativeVelocity
         * @default 0
         */
        suspensionRelativeVelocity?: number;
        /**
         * suspensionForce
         * @default 0
         */
        suspensionForce?: number;
        /**
         * slipInfo
         */
        slipInfo?: number;
        /**
         * skidInfo
         * @default 0
         */
        skidInfo?: number;
        /**
         * suspensionLength
         * @default 0
         */
        suspensionLength?: number;
        /**
         * Max travel distance of the suspension, in meters.
         * @default 1
         */
        maxSuspensionTravel?: number;
        /**
         * If the customSlidingRotationalSpeed should be used.
         * @default false
         */
        useCustomSlidingRotationalSpeed?: boolean;
        /**
         * Speed to apply to the wheel rotation when the wheel is sliding.
         * @default -0.1
         */
        customSlidingRotationalSpeed?: number;
    });
    updateWheel(chassis: Body): void;
}

declare type RaycastVehicleOptions = ConstructorParameters<typeof RaycastVehicle>[0];
/**
 * Vehicle helper class that casts rays from the wheel positions towards the ground and applies forces.
 */
declare class RaycastVehicle {
    /** The car chassis body. */
    chassisBody: Body;
    /** The wheels. */
    wheelInfos: WheelInfo[];
    /** Will be set to true if the car is sliding. */
    sliding: boolean;
    world: World | null;
    /** Index of the right axis. x=0, y=1, z=2 */
    indexRightAxis: number;
    /** Index of the forward axis. x=0, y=1, z=2 */
    indexForwardAxis: number;
    /** Index of the up axis. x=0, y=1, z=2 */
    indexUpAxis: number;
    /** The constraints. */
    constraints: Constraint[];
    /** Optional pre-step callback. */
    preStepCallback: () => void;
    currentVehicleSpeedKmHour: number;
    /** Number of wheels on the ground. */
    numWheelsOnGround: number;
    constructor(options: {
        /** The car chassis body. */
        chassisBody: Body;
        /** Index of the right axis. x=0, y=1, z=2 */
        indexRightAxis?: number;
        /** Index of the forward axis. x=0, y=1, z=2 */
        indexForwardAxis?: number;
        /** Index of the up axis. x=0, y=1, z=2 */
        indexUpAxis?: number;
    });
    /**
     * Add a wheel. For information about the options, see `WheelInfo`.
     */
    addWheel(options?: WheelInfoOptions): number;
    /**
     * Set the steering value of a wheel.
     */
    setSteeringValue(value: number, wheelIndex: number): void;
    /**
     * Set the wheel force to apply on one of the wheels each time step
     */
    applyEngineForce(value: number, wheelIndex: number): void;
    /**
     * Set the braking force of a wheel
     */
    setBrake(brake: number, wheelIndex: number): void;
    /**
     * Add the vehicle including its constraints to the world.
     */
    addToWorld(world: World): void;
    /**
     * Get one of the wheel axles, world-oriented.
     */
    private getVehicleAxisWorld;
    updateVehicle(timeStep: number): void;
    updateSuspension(deltaTime: number): void;
    /**
     * Remove the vehicle including its constraints from the world.
     */
    removeFromWorld(world: World): void;
    castRay(wheel: WheelInfo): number;
    updateWheelTransformWorld(wheel: WheelInfo): void;
    /**
     * Update one of the wheel transform.
     * Note when rendering wheels: during each step, wheel transforms are updated BEFORE the chassis; ie. their position becomes invalid after the step. Thus when you render wheels, you must update wheel transforms before rendering them. See raycastVehicle demo for an example.
     * @param wheelIndex The wheel index to update.
     */
    updateWheelTransform(wheelIndex: number): void;
    /**
     * Get the world transform of one of the wheels
     */
    getWheelTransformWorld(wheelIndex: number): Transform;
    updateFriction(timeStep: number): void;
}

declare type RigidVehicleOptions = ConstructorParameters<typeof RigidVehicle>[0];
/**
 * Simple vehicle helper class with spherical rigid body wheels.
 */
declare class RigidVehicle {
    /**
     * The bodies of the wheels.
     */
    wheelBodies: Body[];
    coordinateSystem: Vec3;
    /**
     * The chassis body.
     */
    chassisBody: Body;
    /**
     * The constraints.
     */
    constraints: (HingeConstraint & {
        motorTargetVelocity?: number;
    })[];
    /**
     * The wheel axes.
     */
    wheelAxes: Vec3[];
    /**
     * The wheel forces.
     */
    wheelForces: number[];
    constructor(options?: {
        /**
         * A Vector3 defining the world coordinate system.
         * @default new Vec3(1, 2, 3)
         */
        coordinateSystem?: Vec3;
        /**
         * Optionally pass a body for the chassis
         */
        chassisBody?: Body;
    });
    /**
     * Add a wheel
     */
    addWheel(options?: {
        /** The wheel body */
        body?: Body;
        /** Position of the wheel, locally in the chassis body. */
        position?: Vec3;
        /** Axis of rotation of the wheel, locally defined in the chassis. */
        axis?: Vec3;
        /** Slide direction of the wheel along the suspension. */
        direction?: Vec3;
    }): number;
    /**
     * Set the steering value of a wheel.
     * @todo check coordinateSystem
     */
    setSteeringValue(value: number, wheelIndex: number): void;
    /**
     * Set the target rotational speed of the hinge constraint.
     */
    setMotorSpeed(value: number, wheelIndex: number): void;
    /**
     * Set the target rotational speed of the hinge constraint.
     */
    disableMotor(wheelIndex: number): void;
    /**
     * Set the wheel force to apply on one of the wheels each time step
     */
    setWheelForce(value: number, wheelIndex: number): void;
    /**
     * Apply a torque on one of the wheels.
     */
    applyWheelForce(value: number, wheelIndex: number): void;
    /**
     * Add the vehicle including its constraints to the world.
     */
    addToWorld(world: World): void;
    private _update;
    /**
     * Remove the vehicle including its constraints from the world.
     */
    removeFromWorld(world: World): void;
    /**
     * Get current rotational velocity of a wheel
     */
    getWheelSpeed(wheelIndex: number): number;
}

/**
 * Smoothed-particle hydrodynamics system
 * @todo Make parameters customizable in the constructor
 */
declare class SPHSystem {
    /**
     * The particles array.
     */
    particles: Body[];
    /**
     * Density of the system (kg/m3).
     * @default 1
     */
    density: number;
    /**
     * Distance below which two particles are considered to be neighbors.
     * It should be adjusted so there are about 15-20 neighbor particles within this radius.
     * @default 1
     */
    smoothingRadius: number;
    /**
     * @default 1
     */
    speedOfSound: number;
    /**
     * Viscosity of the system.
     * @default 0.01
     */
    viscosity: number;
    /**
     * @default 0.000001
     */
    eps: number;
    pressures: number[];
    densities: number[];
    neighbors: Body[][];
    constructor();
    /**
     * Add a particle to the system.
     */
    add(particle: Body): void;
    /**
     * Remove a particle from the system.
     */
    remove(particle: Body): void;
    /**
     * Get neighbors within smoothing volume, save in the array neighbors
     */
    getNeighbors(particle: Body, neighbors: Body[]): void;
    update(): void;
    w(r: number): number;
    gradw(rVec: Vec3, resultVec: Vec3): void;
    nablaw(r: number): number;
}

/**
 * Constraint equation Gauss-Seidel solver.
 * @todo The spook parameters should be specified for each constraint, not globally.
 * @see https://www8.cs.umu.se/kurser/5DV058/VT09/lectures/spooknotes.pdf
 */
declare class GSSolver extends Solver {
    /**
     * The number of solver iterations determines quality of the constraints in the world.
     * The more iterations, the more correct simulation. More iterations need more computations though. If you have a large gravity force in your world, you will need more iterations.
     */
    iterations: number;
    /**
     * When tolerance is reached, the system is assumed to be converged.
     */
    tolerance: number;
    /**
     * @todo remove useless constructor
     */
    constructor();
    /**
     * Solve
     * @return number of iterations performed
     */
    solve(dt: number, world: World): number;
}

declare type SplitSolverNode = {
    body: Body | null;
    children: SplitSolverNode[];
    eqs: Equation[];
    visited: boolean;
};
/**
 * Splits the equations into islands and solves them independently. Can improve performance.
 */
declare class SplitSolver extends Solver {
    /**
     * The number of solver iterations determines quality of the constraints in the world. The more iterations, the more correct simulation. More iterations need more computations though. If you have a large gravity force in your world, you will need more iterations.
     */
    iterations: number;
    /**
     * When tolerance is reached, the system is assumed to be converged.
     */
    tolerance: number;
    /** subsolver */
    subsolver: GSSolver;
    nodes: SplitSolverNode[];
    nodePool: SplitSolverNode[];
    constructor(subsolver: GSSolver);
    /**
     * createNode
     */
    createNode(): SplitSolverNode;
    /**
     * Solve the subsystems
     * @return number of iterations performed
     */
    solve(dt: number, world: World): number;
}

export { AABB, ArrayCollisionMatrix, BODY_SLEEP_STATES, BODY_TYPES, Body, BodyOptions, BodySleepState, BodyType, Box, Broadphase, COLLISION_TYPES, CollisionType, ConeTwistConstraint, ConeTwistConstraintOptions, Constraint, ConstraintOptions, ContactEquation, ContactMaterial, ContactMaterialOptions, ConvexPolyhedron, ConvexPolyhedronContactPoint, Cylinder, DistanceConstraint, Equation, EventTarget, FrictionEquation, GSSolver, GridBroadphase, Heightfield, HeightfieldOptions, HeightfieldPillar, HingeConstraint, HingeConstraintOptions, JacobianElement, LockConstraint, LockConstraintOptions, Mat3, Material, MaterialOptions, NaiveBroadphase, Narrowphase, ObjectCollisionMatrix, Particle, Plane, PointToPointConstraint, Pool, Quaternion, RAY_MODES, Ray, RayMode, RayOptions, RaycastCallback, RaycastResult, RaycastVehicle, RaycastVehicleOptions, RigidVehicle, RigidVehicleOptions, RotationalEquation, RotationalEquationOptions, RotationalMotorEquation, SAPBroadphase, SHAPE_TYPES, SPHSystem, Shape, ShapeOptions, ShapeType, Solver, Sphere, SplitSolver, SplitSolverNode, Spring, SpringOptions, Transform, TransformOptions, Trimesh, Vec3, Vec3Pool, WarmStartCache, WheelInfo, WheelInfoOptions, WheelRaycastResult, World, WorldOptions };
