/**
 * Compiles VBB editor blocks into a native WordPress Playground blueprint.
 *
 * VBB now mixes two kinds of step blocks:
 *
 *  - Native blocks (the original ones) store flat attributes, e.g.
 *    `{ step: 'runPHP', code: '…' }`. These are already valid native steps and
 *    are passed through untouched.
 *
 *  - Ported "step-library" blocks store `{ step, vars }` and must be expanded
 *    into native steps. We delegate that expansion to the `playground-step-library`
 *    compiler so VBB stays in sync with the upstream step definitions.
 *
 *  - The `logicIf` block is converted locally into a `runPHP` step that wraps the
 *    branches in a PHP `if`, then expanded like any other step-library step.
 */
import PlaygroundStepLibrary from 'playground-step-library';

const compiler = new PlaygroundStepLibrary();

/**
 * Quote a value as a PHP single-quoted string literal.
 */
const phpString = ( value ) =>
	`'${ String( value == null ? '' : value ).replace( /\\/g, '\\\\' ).replace( /'/g, "\\'" ) }'`;

const SUPERGLOBALS = {
	GET: '$_GET',
	POST: '$_POST',
	REQUEST: '$_REQUEST',
	SERVER: '$_SERVER',
};

/**
 * Build the PHP boolean expression for a logicIf condition.
 */
function buildCondition( vars = {} ) {
	const { source = 'GET', key = '', operator = 'isset', value = '' } = vars;

	if ( source === 'PHP' ) {
		return value || 'false';
	}

	let ref;
	if ( source === 'CONSTANT' ) {
		ref = `( defined( ${ phpString( key ) } ) ? constant( ${ phpString( key ) } ) : null )`;
	} else {
		const sg = SUPERGLOBALS[ source ] || '$_GET';
		ref = `( isset( ${ sg }[ ${ phpString( key ) } ] ) ? ${ sg }[ ${ phpString( key ) } ] : null )`;
	}

	switch ( operator ) {
		case 'isset':
			return source === 'CONSTANT'
				? `defined( ${ phpString( key ) } )`
				: `isset( ${ SUPERGLOBALS[ source ] || '$_GET' }[ ${ phpString( key ) } ] )`;
		case 'empty':
			return `empty( ${ ref } )`;
		case 'truthy':
			return `(bool) ${ ref }`;
		case '==':
			return `${ ref } == ${ phpString( value ) }`;
		case '!=':
			return `${ ref } != ${ phpString( value ) }`;
		case '>':
			return `${ ref } > ${ phpString( value ) }`;
		case '<':
			return `${ ref } < ${ phpString( value ) }`;
		case 'contains':
			return `( strpos( (string) ${ ref }, ${ phpString( value ) } ) !== false )`;
		default:
			return `(bool) ${ ref }`;
	}
}

/**
 * Strip PHP open/close tags and the wp-load bootstrap from branch code so it can
 * be embedded inside the generated conditional safely.
 */
const stripPhp = ( code = '' ) =>
	code
		.replace( /<\?php/g, '' )
		.replace( /\?>/g, '' )
		.replace( /require_once\s+['"]wordpress\/wp-load\.php['"]\s*;?/g, '' )
		.trim();

/**
 * Convert a logicIf step into a runPHP step-library step.
 */
function logicIfToRunPHP( step ) {
	const vars = step.vars || {};
	const condition = buildCondition( vars );
	const thenCode = stripPhp( vars.thenCode );
	const elseCode = stripPhp( vars.elseCode );

	let code = `<?php require_once 'wordpress/wp-load.php';\nif ( ${ condition } ) {\n${ thenCode }\n}`;
	if ( elseCode ) {
		code += ` else {\n${ elseCode }\n}`;
	}

	return { step: 'runPHP', vars: { code } };
}

/**
 * Expand a single step-library style step into native steps.
 *
 * Steps are compiled one at a time, so the upstream `${stepIndex}` placeholder
 * (used to keep generated filenames unique) is not substituted by the compiler.
 * We substitute it here with a caller-provided unique index to avoid filename
 * collisions when the same step type is used more than once.
 *
 * Falls back to the raw step if the compiler cannot handle it.
 *
 * @param {Object} step  The step-library step to expand.
 * @param {number} index Unique index used to disambiguate generated artifacts.
 */
function expand( step, index ) {
	try {
		const result = compiler.compile( { steps: [ step ] } );
		const steps = Array.isArray( result?.steps ) ? result.steps : [ step ];
		return JSON.parse(
			JSON.stringify( steps ).replace( /\$\{stepIndex\}/g, String( index ) )
		);
	} catch ( error ) {
		// eslint-disable-next-line no-console
		console.warn( `Failed to compile step "${ step.step }":`, error );
		return [ step ];
	}
}

/**
 * Remove duplicate scaffolding steps (e.g. repeated `mkdir` of mu-plugins)
 * produced when steps are expanded independently.
 */
function dedupeScaffolding( steps ) {
	const seen = new Set();
	return steps.filter( ( step ) => {
		if ( step?.step !== 'mkdir' ) {
			return true;
		}
		const key = JSON.stringify( step );
		if ( seen.has( key ) ) {
			return false;
		}
		seen.add( key );
		return true;
	} );
}

/**
 * Compile the editor's raw step list into native blueprint steps.
 *
 * @param {Array<Object>} rawSteps Step objects taken from block attributes.
 * @return {Array<Object>} Native blueprint steps.
 */
export function compileSteps( rawSteps ) {
	const out = [];

	( rawSteps || [] ).forEach( ( step, index ) => {
		if ( ! step || typeof step !== 'object' || ! step.step ) {
			return;
		}

		if ( step.step === 'logicIf' ) {
			out.push( ...expand( logicIfToRunPHP( step ), index ) );
			return;
		}

		// Ported step-library blocks carry a `vars` object and need expansion.
		if ( step.vars && typeof step.vars === 'object' ) {
			out.push( ...expand( step, index ) );
			return;
		}

		// Native flat blocks are already valid blueprint steps.
		out.push( step );
	} );

	return dedupeScaffolding( out );
}
