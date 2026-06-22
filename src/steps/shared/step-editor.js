/**
 * Shared editor used by the auto-generated playground-step-library step blocks.
 *
 * Each generated block stores its data as `{ step, vars }` (the step-library
 * blueprint shape). This factory renders a generic, schema-driven form from the
 * block's `vbbFields` metadata so every ported step gets a consistent UI without
 * hand-written editors.
 */
import { __ } from '@wordpress/i18n';
import { registerBlockType } from '@wordpress/blocks';
import { box as defaultIcon } from '@wordpress/icons';
import { useBlockProps } from '@wordpress/block-editor';
import {
	Placeholder,
	TextControl,
	TextareaControl,
	ToggleControl,
	Icon,
	__experimentalVStack as VStack,
	__experimentalHStack as HStack,
	__experimentalText as Text,
} from '@wordpress/components';

/**
 * Render a single field control bound to attributes.vars[name].
 */
function FieldControl( { field, vars, setVars } ) {
	const value = vars?.[ field.name ];
	const label = field.required ? `${ field.label } *` : field.label;

	if ( field.type === 'toggle' ) {
		return (
			<ToggleControl
				__nextHasNoMarginBottom
				label={ label }
				help={ field.help }
				checked={ !! value }
				onChange={ ( checked ) => setVars( field.name, checked ) }
			/>
		);
	}

	if ( field.type === 'textarea' ) {
		return (
			<TextareaControl
				__nextHasNoMarginBottom
				label={ label }
				help={ field.help }
				value={ value || '' }
				onChange={ ( next ) => setVars( field.name, next ) }
			/>
		);
	}

	return (
		<TextControl
			__nextHasNoMarginBottom
			label={ label }
			help={ field.help }
			value={ value || '' }
			onChange={ ( next ) => setVars( field.name, next ) }
		/>
	);
}

/**
 * Register a generated step block from its block.json metadata.
 *
 * @param {Object} metadata The imported block.json (with a `vbbFields` array).
 */
export function registerStepBlock( metadata ) {
	const fields = metadata.vbbFields || [];

	function Edit( { attributes, setAttributes, isSelected } ) {
		const vars = attributes.vars || {};
		const setVars = ( name, value ) =>
			setAttributes( { vars: { ...vars, [ name ]: value } } );

		return (
			<div { ...useBlockProps() }>
				<Placeholder
					preview={
						<VStack style={ { width: '100%' } } spacing={ 3 }>
							<HStack justify="left" align="center" spacing={ 3 }>
								<Icon icon={ defaultIcon } size={ 28 } className="step-icon" />
								<VStack spacing={ 1 }>
									<Text upperCase size={ 12 } weight={ 500 } color="#949494">
										{ metadata.title }
									</Text>
									{ ! isSelected && (
										<Text weight={ 600 }>{ metadata.description }</Text>
									) }
								</VStack>
							</HStack>
							{ isSelected && fields.length > 0 && (
								<VStack spacing={ 3 } style={ { width: '100%' } }>
									{ fields.map( ( field ) => (
										<FieldControl
											key={ field.name }
											field={ field }
											vars={ vars }
											setVars={ setVars }
										/>
									) ) }
								</VStack>
							) }
							{ isSelected && fields.length === 0 && (
								<Text>
									{ __(
										'This step has no configurable options.',
										'wp-playground-blueprint-editor'
									) }
								</Text>
							) }
						</VStack>
					}
				/>
			</div>
		);
	}

	registerBlockType( metadata.name, {
		icon: defaultIcon,
		edit: Edit,
	} );
}
