/**
 * Conditional branch step block ("If / Else").
 *
 * Stores `{ step: 'logicIf', vars: { source, key, operator, value, thenCode, elseCode } }`.
 * At compile time (see editor/utils.js) it is converted into a `runPHP` step whose
 * code wraps the branches in a PHP `if` evaluating the chosen condition variable,
 * giving conditional branching driven by query params / GET / POST / etc.
 */
import { __ } from '@wordpress/i18n';
import { registerBlockType } from '@wordpress/blocks';
import { shuffle as icon } from '@wordpress/icons';
import { useBlockProps } from '@wordpress/block-editor';
import {
	Placeholder,
	TextControl,
	TextareaControl,
	SelectControl,
	Icon,
	__experimentalVStack as VStack,
	__experimentalHStack as HStack,
	__experimentalText as Text,
} from '@wordpress/components';

import metadata from './block.json';

const SOURCES = [
	{ label: 'Query param ($_GET)', value: 'GET' },
	{ label: 'Posted value ($_POST)', value: 'POST' },
	{ label: 'GET or POST ($_REQUEST)', value: 'REQUEST' },
	{ label: 'Server var ($_SERVER)', value: 'SERVER' },
	{ label: 'PHP constant', value: 'CONSTANT' },
	{ label: 'Raw PHP expression', value: 'PHP' },
];

const OPERATORS = [
	{ label: 'is set', value: 'isset' },
	{ label: 'is empty', value: 'empty' },
	{ label: 'is truthy', value: 'truthy' },
	{ label: 'equals (==)', value: '==' },
	{ label: 'not equals (!=)', value: '!=' },
	{ label: 'greater than (>)', value: '>' },
	{ label: 'less than (<)', value: '<' },
	{ label: 'contains', value: 'contains' },
];

const NEEDS_VALUE = [ '==', '!=', '>', '<', 'contains' ];

function Edit( { attributes, setAttributes, isSelected } ) {
	const vars = attributes.vars || {};
	const setVar = ( name, value ) =>
		setAttributes( { vars: { ...vars, [ name ]: value } } );

	const isPhp = vars.source === 'PHP';

	return (
		<div { ...useBlockProps() }>
			<Placeholder
				preview={
					<VStack style={ { width: '100%' } } spacing={ 3 }>
						<HStack justify="left" align="center" spacing={ 3 }>
							<Icon icon={ icon } size={ 28 } className="step-icon" />
							<VStack spacing={ 1 }>
								<Text upperCase size={ 12 } weight={ 500 } color="#949494">
									{ metadata.title }
								</Text>
								{ ! isSelected && (
									<Text weight={ 600 }>
										{ isPhp
											? __( 'if ( <PHP expression> )', 'wp-playground-blueprint-editor' )
											: `if ( ${ vars.source }[${ vars.key || '…' }] ${ vars.operator } ${ vars.value || '' } )` }
									</Text>
								) }
							</VStack>
						</HStack>
						{ isSelected && (
							<VStack spacing={ 3 } style={ { width: '100%' } }>
								<SelectControl
									__nextHasNoMarginBottom
									label={ __( 'Condition source', 'wp-playground-blueprint-editor' ) }
									value={ vars.source }
									options={ SOURCES }
									onChange={ ( v ) => setVar( 'source', v ) }
								/>
								{ ! isPhp && (
									<>
										<TextControl
											__nextHasNoMarginBottom
											label={ __( 'Key / variable name', 'wp-playground-blueprint-editor' ) }
											help={ __( 'e.g. "source", "id", "token"', 'wp-playground-blueprint-editor' ) }
											value={ vars.key || '' }
											onChange={ ( v ) => setVar( 'key', v ) }
										/>
										<SelectControl
											__nextHasNoMarginBottom
											label={ __( 'Operator', 'wp-playground-blueprint-editor' ) }
											value={ vars.operator }
											options={ OPERATORS }
											onChange={ ( v ) => setVar( 'operator', v ) }
										/>
										{ NEEDS_VALUE.includes( vars.operator ) && (
											<TextControl
												__nextHasNoMarginBottom
												label={ __( 'Compare value', 'wp-playground-blueprint-editor' ) }
												value={ vars.value || '' }
												onChange={ ( v ) => setVar( 'value', v ) }
											/>
										) }
									</>
								) }
								{ isPhp && (
									<TextControl
										__nextHasNoMarginBottom
										label={ __( 'PHP expression', 'wp-playground-blueprint-editor' ) }
										help={ __( 'Evaluated as: if ( <expression> )', 'wp-playground-blueprint-editor' ) }
										value={ vars.value || '' }
										onChange={ ( v ) => setVar( 'value', v ) }
									/>
								) }
								<TextareaControl
									__nextHasNoMarginBottom
									label={ __( 'Then (PHP, condition true)', 'wp-playground-blueprint-editor' ) }
									value={ vars.thenCode || '' }
									onChange={ ( v ) => setVar( 'thenCode', v ) }
								/>
								<TextareaControl
									__nextHasNoMarginBottom
									label={ __( 'Else (PHP, optional)', 'wp-playground-blueprint-editor' ) }
									value={ vars.elseCode || '' }
									onChange={ ( v ) => setVar( 'elseCode', v ) }
								/>
							</VStack>
						) }
					</VStack>
				}
			/>
		</div>
	);
}

registerBlockType( metadata.name, {
	icon,
	edit: Edit,
} );
